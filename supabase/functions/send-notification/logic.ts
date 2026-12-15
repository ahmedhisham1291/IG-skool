// send-notification: called by pg_cron every minute while there is work. It claims the pending
// notification events (raised by triggers, see supabase/migrations/*_notifications.sql), writes
// one inbox row per recipient, pushes the new rows through Expo to users whose push preference
// is on, then reads the receipts of pushes older than 15 minutes and removes dead tokens. While the
// `feature.notifications` switch is off, events are claimed and closed without an inbox row or push.
import type { z } from 'zod';
import type {
  NotificationEvent,
  NotifyStore,
  StoredNotification,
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
import { buildNotifications } from './text.ts';
import { safeFailure, safeFailureText } from '../_shared/log_safe.ts';

type Stats = z.infer<typeof output>;

export const DEFAULT_MAX_EVENTS = 50;
export const MAX_EVENT_TRIES = 5;
/** Expo advises reading receipts about 15 minutes after sending, and keeps them for 24 hours. */
export const RECEIPT_DELAY_MS = 15 * 60 * 1000;
export const RECEIPT_TTL_MS = 24 * 60 * 60 * 1000;
export const EVENT_RETENTION_MS = 30 * 24 * 60 * 60 * 1000;

function chunks<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

/** Pushes new inbox rows to every token of users whose push preference is on. */
async function deliver(
  notify: NotifyStore,
  push: PushSender,
  rows: StoredNotification[],
  stats: Stats,
  log: ScheduledDeps['log'],
): Promise<void> {
  if (rows.length === 0) return;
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
    let tickets;
    try {
      tickets = await push.send(batch.map((m) => m.message));
    } catch (error) {
      stats.push_errors += batch.length;
      log.error('send-notification.push_failed', {
        ...safeFailure(error),
        count: batch.length,
      });
      continue;
    }
    const saved: { ticket_id: string; user_id: string; token: string }[] = [];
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
    if (saved.length > 0) await notify.saveTickets(saved);
  }
  if (dead.size > 0) stats.tokens_removed += await notify.removeTokens([...dead]);
}

async function processEvent(
  deps: ScheduledDeps,
  event: NotificationEvent,
  stats: Stats,
): Promise<void> {
  const { notify } = deps;
  let stored: StoredNotification[];
  try {
    const ctx = await notify.eventContext(event);
    const rows = ctx ? buildNotifications(event, ctx, await notify.audience(event)) : [];
    stored = rows.length > 0 ? await notify.insertNotifications(rows) : [];
    stats.notifications += stored.length;
    await notify.finishEvent(event.id, null, true);
  } catch (error) {
    stats.failed_events++;
    deps.log.error('send-notification.event_failed', { event: event.id, ...safeFailure(error) });
    // last_error keeps the safe form too: messages can hold names, emails or rows.
    await notify.finishEvent(event.id, safeFailureText(error), event.tries >= MAX_EVENT_TRIES);
    return;
  }
  // The inbox rows are written; a push that fails now is not retried (the inbox still has it).
  if (!deps.push) return;
  try {
    await deliver(notify, deps.push, stored, stats, deps.log);
  } catch (error) {
    deps.log.error('send-notification.deliver_failed', { event: event.id, ...safeFailure(error) });
  }
}

/** Reads due receipts, removes tokens Expo reports gone, and forgets settled tickets. */
async function checkReceipts(deps: ScheduledDeps, push: PushSender, stats: Stats): Promise<void> {
  const now = deps.now().getTime();
  const due = await deps.notify.dueTickets(new Date(now - RECEIPT_DELAY_MS), PUSH_RECEIPT_BATCH);
  if (due.length === 0) return;
  const receipts = await push.receipts(due.map((t) => t.ticket_id));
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

export const spec: ScheduledSpec<typeof input, Stats> = {
  name: 'send-notification',
  input,
  async run(deps, body) {
    const stats: Stats = {
      events: 0,
      failed_events: 0,
      notifications: 0,
      pushes_sent: 0,
      push_errors: 0,
      receipts_checked: 0,
      tokens_removed: 0,
    };
    // Read before the claim: while the switch is off, claimed events are closed unsent, so turning
    // it on again does not release a burst of old news.
    const on = await deps.notify.featureOn('notifications');
    const events = await deps.notify.claimEvents(body.max_events ?? DEFAULT_MAX_EVENTS);
    stats.events = events.length;
    for (const event of events) {
      if (on) await processEvent(deps, event, stats);
      else await deps.notify.finishEvent(event.id, null, true);
    }
    if (deps.push) await checkReceipts(deps, deps.push, stats);
    await deps.notify.pruneEvents(new Date(deps.now().getTime() - EVENT_RETENTION_MS));
    return stats;
  },
};
