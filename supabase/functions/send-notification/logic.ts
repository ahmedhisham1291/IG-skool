// send-notification: called by pg_cron every minute while there is work. It claims the pending
// notification events (raised by triggers, see supabase/migrations/*_notifications.sql), writes
// one inbox row per recipient, pushes the new rows through Expo to users whose push preference
// is on, then reads the receipts of pushes older than 15 minutes and removes dead tokens. While the
// `feature.notifications` switch is off, events are claimed and closed without an inbox row or push.
// A slow push service cannot cost an inbox row: every claimed event is stored and closed before
// the first push, and pushes stop at the run budget (docs/adr/0089).
import { isAccountNotice, type NotificationKind } from '@ig-skool/shared';
import type { z } from 'zod';
import {
  MAX_EVENT_CLAIMS,
  type NotificationEvent,
  type PushTicketRow,
  type StoredNotification,
} from '../_shared/notify_ports.ts';
import {
  DEAD_TOKEN_ERROR,
  PUSH_RECEIPT_BATCH,
  PUSH_SEND_BATCH,
  type PushMessage,
  type PushSender,
} from '../_shared/push.ts';
import type { ScheduledDeps, ScheduledSpec } from '../_shared/scheduled.ts';
import { input, type output } from './schema.ts';
import { accountEmail, buildNotifications } from './text.ts';
import { safeFailure, safeFailureText } from '../_shared/log_safe.ts';

type Stats = z.infer<typeof output>;

export const DEFAULT_MAX_EVENTS = 50;
export const MAX_EVENT_TRIES = MAX_EVENT_CLAIMS;
/**
 * No event is taken and no push or receipt read starts after this much of a run. The rest of the
 * platform's 150 s wall clock is for the call in hand (Expo's time limit is 10 s) and the cleanup.
 */
export const PUSH_BUDGET_MS = 100_000;
/** An event at its last try still open this long after that claim has no run left to finish it. */
export const ABANDONED_AFTER_MS = 60 * 60 * 1000;
export const ABANDONED_ERROR = 'abandoned';
/** Expo advises reading receipts about 15 minutes after sending, and keeps them for 24 hours. */
export const RECEIPT_DELAY_MS = 15 * 60 * 1000;
export const RECEIPT_TTL_MS = 24 * 60 * 60 * 1000;
export const EVENT_RETENTION_MS = 30 * 24 * 60 * 60 * 1000;

function chunks<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

type SentTicket = Omit<PushTicketRow, 'created_at'>;

/**
 * Keeps the tickets of sent pushes for their receipts. A failure costs those receipts only: the
 * pushes have left, and nothing sends the ones after them later, so the run goes on.
 */
async function keepTickets(deps: ScheduledDeps, tickets: SentTicket[], stats: Stats) {
  try {
    await deps.notify.saveTickets(tickets);
  } catch (error) {
    stats.tickets_lost += tickets.length;
    deps.log.error('send-notification.tickets_failed', {
      ...safeFailure(error),
      count: tickets.length,
    });
  }
}

/** Pushes new inbox rows to every token of users whose push preference is on, until `deadline`. */
async function deliver(
  deps: ScheduledDeps,
  push: PushSender,
  rows: StoredNotification[],
  stats: Stats,
  deadline: number,
): Promise<void> {
  const { notify, log } = deps;
  if (rows.length === 0) return;
  // Past the budget nothing is read only to be counted: each row counts once as skipped.
  if (deps.now().getTime() >= deadline) {
    stats.pushes_skipped += rows.length;
    return;
  }
  const allowed = await notify.pushAllowed([...new Set(rows.map((r) => r.user_id))]);
  if (allowed.size === 0) return;
  const tokens = await notify.pushTokens([...allowed]);
  const messages: { user_id: string; message: PushMessage }[] = [];
  for (const row of rows) {
    if (!allowed.has(row.user_id)) continue;
    for (const t of tokens.filter((x) => x.user_id === row.user_id)) {
      messages.push({
        user_id: row.user_id,
        message: {
          to: t.token,
          title: row.title,
          body: row.body,
          data: { notification_id: row.id, kind: row.kind, ...row.data },
        },
      });
    }
  }
  const dead = new Set<string>();
  for (const batch of chunks(messages, PUSH_SEND_BATCH)) {
    if (deps.now().getTime() >= deadline) {
      stats.pushes_skipped += batch.length;
      continue;
    }
    let tickets;
    try {
      tickets = await push.send(
        batch.map((m) => m.message),
        deadline,
      );
    } catch (error) {
      stats.push_errors += batch.length;
      log.error('send-notification.push_failed', {
        ...safeFailure(error),
        count: batch.length,
      });
      continue;
    }
    const saved: SentTicket[] = [];
    tickets.forEach((ticket, i) => {
      const m = batch[i]!;
      if (ticket.status === 'ok') {
        stats.pushes_sent++;
        saved.push({ ticket_id: ticket.id, user_id: m.user_id, token: m.message.to });
      } else {
        stats.push_errors++;
        if (ticket.error === DEAD_TOKEN_ERROR) dead.add(m.message.to);
      }
    });
    if (saved.length > 0) await keepTickets(deps, saved, stats);
  }
  if (dead.size > 0) stats.tokens_removed += await notify.removeTokens([...dead]);
}

/** Notes why an event failed; when that fails too it stays claimed and is retried after 5 minutes. */
async function recordFailure(deps: ScheduledDeps, event: NotificationEvent, failure: unknown) {
  try {
    // last_error keeps the safe form too: messages can hold names, emails or rows.
    const giveUp = event.tries >= MAX_EVENT_TRIES;
    await deps.notify.finishEvent(event.id, safeFailureText(failure), giveUp);
  } catch (error) {
    deps.log.error('send-notification.record_failed', { event: event.id, ...safeFailure(error) });
  }
}

/** News about an account also goes to its email. A mail that fails is logged, not retried. */
async function emailNotice(
  deps: ScheduledDeps,
  row: { user_id: string; kind: NotificationKind },
): Promise<void> {
  if (!deps.email || !isAccountNotice(row.kind)) return;
  try {
    const to = await deps.notify.parentEmail(row.user_id);
    if (to) await deps.email.send({ to, ...accountEmail(deps.appName, row.kind) });
  } catch (error) {
    deps.log.error('send-notification.email_failed', { ...safeFailure(error) });
  }
}

/** With notifications switched off an event is closed unsent, except that account news is mailed. */
async function closeSwitchedOff(deps: ScheduledDeps, event: NotificationEvent): Promise<void> {
  await deps.notify.finishEvent(event.id, null, true);
  if (!isAccountNotice(event.kind)) return;
  for (const { user_id } of await deps.notify.audience(event)) {
    await emailNotice(deps, { user_id, kind: event.kind });
  }
}

/** Writes the inbox rows of one event and closes it. Null when it failed (it is then retried). */
async function storeEvent(
  deps: ScheduledDeps,
  event: NotificationEvent,
  stats: Stats,
): Promise<StoredNotification[] | null> {
  const { notify } = deps;
  try {
    const ctx = await notify.eventContext(event);
    const audience = ctx ? await notify.audience(event) : [];
    const rows = ctx ? buildNotifications(deps.appName, event, ctx, audience) : [];
    const stored = rows.length > 0 ? await notify.insertNotifications(rows) : [];
    // After the inbox row, whose dedupe key keeps a retried event from mailing twice.
    for (const row of stored) await emailNotice(deps, row);
    stats.notifications += stored.length;
    await notify.finishEvent(event.id, null, true);
    return stored;
  } catch (error) {
    stats.failed_events++;
    deps.log.error('send-notification.event_failed', { event: event.id, ...safeFailure(error) });
    await recordFailure(deps, event, error);
    return null;
  }
}

/** Hands an unreached event back; one that fails stays claimed and is retried after 5 minutes. */
async function releaseEvent(deps: ScheduledDeps, event: NotificationEvent, stats: Stats) {
  try {
    await deps.notify.releaseEvent(event);
    stats.events_released++;
  } catch (error) {
    deps.log.error('send-notification.release_failed', { event: event.id, ...safeFailure(error) });
  }
}

/** Stores every claimed event the budget allows, hands the rest back, then pushes. */
async function processEvents(
  deps: ScheduledDeps,
  events: NotificationEvent[],
  stats: Stats,
  deadline: number,
): Promise<void> {
  const stored: { event: string; rows: StoredNotification[] }[] = [];
  for (const event of events) {
    if (deps.now().getTime() >= deadline) {
      await releaseEvent(deps, event, stats);
      continue;
    }
    const rows = await storeEvent(deps, event, stats);
    if (rows) stored.push({ event: event.id, rows });
  }
  // The inbox rows are written and the events closed; a push that fails now is not retried (the
  // inbox still has it).
  if (!deps.push) return;
  for (const { event, rows } of stored) {
    try {
      await deliver(deps, deps.push, rows, stats, deadline);
    } catch (error) {
      deps.log.error('send-notification.deliver_failed', { event, ...safeFailure(error) });
    }
  }
}

/** Reads due receipts, removes tokens Expo reports gone, and forgets settled tickets. */
async function checkReceipts(
  deps: ScheduledDeps,
  push: PushSender,
  stats: Stats,
  deadline: number,
): Promise<void> {
  const now = deps.now().getTime();
  if (now >= deadline) return;
  const due = await deps.notify.dueTickets(new Date(now - RECEIPT_DELAY_MS), PUSH_RECEIPT_BATCH);
  if (due.length === 0) return;
  const receipts = await push.receipts(
    due.map((t) => t.ticket_id),
    deadline,
  );
  const settled: string[] = [];
  const dead = new Set<string>();
  for (const ticket of due) {
    const receipt = receipts.get(ticket.ticket_id);
    if (receipt) {
      stats.receipts_checked++;
      settled.push(ticket.ticket_id);
      if (receipt.status === 'error' && receipt.error === DEAD_TOKEN_ERROR) dead.add(ticket.token);
    } else if (Date.parse(ticket.created_at) < now - RECEIPT_TTL_MS) {
      settled.push(ticket.ticket_id);
    }
  }
  if (dead.size > 0) stats.tokens_removed += await deps.notify.removeTokens([...dead]);
  if (settled.length > 0) await deps.notify.deleteTickets(settled);
}

/** Closes the events no claim takes again, so pruning removes them after the retention time. */
async function closeAbandoned(deps: ScheduledDeps, stats: Stats): Promise<void> {
  const before = new Date(deps.now().getTime() - ABANDONED_AFTER_MS);
  stats.events_abandoned = await deps.notify.closeAbandonedEvents(before, ABANDONED_ERROR);
  if (stats.events_abandoned > 0) {
    deps.log.error('send-notification.events_abandoned', {
      code: ABANDONED_ERROR,
      count: stats.events_abandoned,
    });
  }
}

export const spec: ScheduledSpec<typeof input, Stats> = {
  name: 'send-notification',
  input,
  async run(deps, body) {
    const deadline = deps.now().getTime() + PUSH_BUDGET_MS;
    const stats: Stats = {
      events: 0,
      failed_events: 0,
      events_released: 0,
      events_abandoned: 0,
      notifications: 0,
      pushes_sent: 0,
      push_errors: 0,
      pushes_skipped: 0,
      tickets_lost: 0,
      receipts_checked: 0,
      tokens_removed: 0,
    };
    // Read before the claim: while the switch is off, claimed events are closed unsent, so turning
    // it on again does not release a burst of old news.
    const on = await deps.notify.featureOn('notifications');
    const events = await deps.notify.claimEvents(body.max_events ?? DEFAULT_MAX_EVENTS);
    stats.events = events.length;
    if (on) await processEvents(deps, events, stats, deadline);
    else for (const event of events) await closeSwitchedOff(deps, event);
    if (deps.push) await checkReceipts(deps, deps.push, stats, deadline);
    await closeAbandoned(deps, stats);
    await deps.notify.pruneEvents(new Date(deps.now().getTime() - EVENT_RETENTION_MS));
    return stats;
  },
};
