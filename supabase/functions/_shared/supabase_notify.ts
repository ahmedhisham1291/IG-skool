// The real NotifyStore on supabase-js with the service role. The weekly numbers come from the
// W13 views (v_lesson_progress, v_attempt_history; docs/adr/0008), aggregated per kid in SQL by
// weekly_kid_summary().
import {
  type AppSettingRow,
  featureKey,
  isAccountNotice,
  isFeatureOn,
  readAllRows,
  readFeatureSwitches,
} from '@ig-skool/shared';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  type EventContext,
  type KidRef,
  type KidWeekData,
  MAX_EVENT_CLAIMS,
  type NewNotification,
  type NotificationEvent,
  type NotifyStore,
  type NotifySwitch,
  type PushTicketRow,
  type PushTokenRow,
  type Recipient,
  type StoredNotification,
} from './notify_ports.ts';

/** Ids per `in (...)` filter, to keep request URLs short. */
const IN_CHUNK = 150;

type Result<T> = { data: T; error: { message: string } | null };

function check<T>(result: Result<T>, what: string): T {
  if (result.error) throw new Error(`${what}: ${result.error.message}`);
  return result.data;
}

function chunks<T>(items: T[], size = IN_CHUNK): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

function num(value: unknown): number | null {
  return value === null || value === undefined ? null : Number(value);
}

export class SupabaseNotifyStore implements NotifyStore {
  constructor(private readonly db: SupabaseClient) {}

  async claimEvents(limit: number): Promise<NotificationEvent[]> {
    const res = await this.db.rpc('claim_notification_events', { p_limit: limit });
    return (check(res, 'claim_notification_events') ?? []) as NotificationEvent[];
  }

  async eventContext(event: NotificationEvent): Promise<EventContext | null> {
    if (event.kind === 'lesson_published') {
      const res = await this.db
        .from('lessons')
        .select('id, title')
        .eq('id', event.entity_id)
        .maybeSingle();
      const row = check(res, 'lessons.select') as { id: string; title: string } | null;
      return row ? { kind: event.kind, lesson_id: row.id, lesson_title: row.title } : null;
    }
    if (event.kind === 'attachment_added') {
      const res = await this.db
        .from('attachments')
        .select('id, lesson_id, lessons(title)')
        .eq('id', event.entity_id)
        .maybeSingle();
      const row = check(res, 'attachments.select') as {
        id: string;
        lesson_id: string | null;
        lessons: { title: string } | null;
      } | null;
      if (!row?.lesson_id || !row.lessons) return null;
      return {
        kind: event.kind,
        attachment_id: row.id,
        lesson_id: row.lesson_id,
        lesson_title: row.lessons.title,
      };
    }
    if (event.kind === 'kid_added') return { kind: event.kind, kid_id: event.entity_id };
    if (event.kind === 'kid_code_made') {
      const res = await this.db
        .from('audit_log')
        .select('entity_id')
        .eq('id', event.entity_id)
        .maybeSingle();
      const row = check(res, 'audit_log.select') as { entity_id: string | null } | null;
      return row?.entity_id ? { kind: event.kind, kid_id: row.entity_id } : null;
    }
    if (event.kind === 'gift_reached') {
      // Taken back or given in the meantime: nothing is left to tell.
      const res = await this.db
        .from('gifts')
        .select('kid_id')
        .eq('id', event.entity_id)
        .is('given_at', null)
        .maybeSingle();
      const row = check(res, 'gifts.select') as { kid_id: string } | null;
      return row ? { kind: event.kind, kid_id: row.kid_id } : null;
    }
    if (isAccountNotice(event.kind)) return { kind: event.kind };
    if (event.kind === 'kid_signed_in') {
      const res = await this.db
        .from('device_codes')
        .select('kid_id')
        .eq('id', event.entity_id)
        .maybeSingle();
      const row = check(res, 'device_codes.select') as { kid_id: string } | null;
      return row ? { kind: event.kind, kid_id: row.kid_id } : null;
    }
    const res = await this.db
      .from('attempts')
      .select('id, score, max_score, assessments(title, lesson_id)')
      .eq('id', event.entity_id)
      .maybeSingle();
    const row = check(res, 'attempts.select') as {
      id: string;
      score: unknown;
      max_score: unknown;
      assessments: { title: string; lesson_id: string | null } | null;
    } | null;
    if (!row?.assessments) return null;
    return {
      kind: 'exam_result',
      attempt_id: row.id,
      lesson_id: row.assessments.lesson_id,
      exam_title: row.assessments.title,
      score: num(row.score),
      max_score: num(row.max_score),
    };
  }

  async audience(event: NotificationEvent): Promise<Recipient[]> {
    // Every kid for a new lesson: past max_rows, so the database answers one JSON array instead of
    // rows (docs/adr/0079, addendum of 28 December): one run, one moment, whole or an error. An
    // answer that is no array throws: the event then fails and is tried again, not closed untold.
    const res = await this.db.rpc('notification_audience_list', {
      p_kind: event.kind,
      p_entity: event.entity_id,
    });
    const list: unknown = check(res, 'notification_audience_list');
    if (!Array.isArray(list)) throw new Error('notification_audience_list: no list');
    return list as Recipient[];
  }

  async insertNotifications(rows: NewNotification[]): Promise<StoredNotification[]> {
    const out: StoredNotification[] = [];
    for (const part of chunks(rows, 500)) {
      const res = await this.db
        .from('notifications')
        .upsert(part, { onConflict: 'user_id,dedupe_key', ignoreDuplicates: true })
        .select('id, user_id, kind, title, body, data, dedupe_key');
      out.push(...((check(res, 'notifications.insert') ?? []) as StoredNotification[]));
    }
    return out;
  }

  async pushAllowed(userIds: string[]): Promise<Set<string>> {
    const off = new Set<string>();
    for (const part of chunks(userIds)) {
      const res = await this.db
        .from('notification_prefs')
        .select('user_id')
        .in('user_id', part)
        .eq('push', false);
      for (const r of (check(res, 'notification_prefs.select') ?? []) as { user_id: string }[])
        off.add(r.user_id);
    }
    return new Set(userIds.filter((id) => !off.has(id)));
  }

  async pushTokens(userIds: string[]): Promise<PushTokenRow[]> {
    const out: PushTokenRow[] = [];
    for (const part of chunks(userIds)) {
      // A user's tokens are not capped by the table (only register_push_token keeps ten), so 150
      // users can hold more than max_rows tokens: read in counted pages.
      const res = await readAllRows('push_tokens', (from, to) =>
        this.db
          .from('push_tokens')
          .select('user_id, token', { count: 'exact' })
          .in('user_id', part)
          .order('user_id')
          .order('token')
          .range(from, to),
      );
      out.push(...((check(res, 'push_tokens.select') ?? []) as PushTokenRow[]));
    }
    return out;
  }

  async removeTokens(tokens: string[]): Promise<number> {
    let count = 0;
    for (const part of chunks(tokens)) {
      const res = await this.db.from('push_tokens').delete().in('token', part).select('token');
      count += (check(res, 'push_tokens.delete') ?? []).length;
    }
    return count;
  }

  async saveTickets(rows: Omit<PushTicketRow, 'created_at'>[]): Promise<void> {
    const res = await this.db.from('push_tickets').upsert(rows, { ignoreDuplicates: true });
    check(res, 'push_tickets.insert');
  }

  async dueTickets(before: Date, limit: number): Promise<PushTicketRow[]> {
    const res = await this.db
      .from('push_tickets')
      .select('ticket_id, user_id, token, created_at')
      .lte('created_at', before.toISOString())
      .order('created_at')
      .limit(limit);
    return (check(res, 'push_tickets.select') ?? []) as PushTicketRow[];
  }

  async deleteTickets(ticketIds: string[]): Promise<void> {
    for (const part of chunks(ticketIds))
      check(
        await this.db.from('push_tickets').delete().in('ticket_id', part),
        'push_tickets.delete',
      );
  }

  async finishEvent(id: string, error: string | null, giveUp: boolean): Promise<void> {
    const done = error === null || giveUp;
    const patch = done
      ? { processed_at: new Date().toISOString(), last_error: error }
      : { claimed_at: null, last_error: error };
    check(await this.db.from('notification_events').update(patch).eq('id', id), 'events.update');
  }

  async releaseEvent(event: NotificationEvent): Promise<void> {
    // Matched on the try count it was claimed with, so a later claim by another run is untouched.
    const res = await this.db
      .from('notification_events')
      .update({ claimed_at: null, tries: event.tries - 1 })
      .eq('id', event.id)
      .eq('tries', event.tries)
      .is('processed_at', null);
    check(res, 'events.release');
  }

  async closeAbandonedEvents(claimedBefore: Date, error: string): Promise<number> {
    const res = await this.db
      .from('notification_events')
      .update({ processed_at: new Date().toISOString(), last_error: error })
      .is('processed_at', null)
      .gte('tries', MAX_EVENT_CLAIMS)
      .lt('claimed_at', claimedBefore.toISOString())
      .select('id');
    return ((check(res, 'events.close_abandoned') ?? []) as { id: string }[]).length;
  }

  async pruneEvents(before: Date): Promise<void> {
    const res = await this.db
      .from('notification_events')
      .delete()
      .lt('processed_at', before.toISOString());
    check(res, 'events.prune');
  }

  async weeklyCandidates(weekEnding: string, limit: number): Promise<string[]> {
    const res = await this.db.rpc('weekly_report_candidates', {
      p_week: weekEnding,
      p_limit: limit,
    });
    return ((check(res, 'weekly_report_candidates') ?? []) as { parent_id: string }[]).map(
      (r) => r.parent_id,
    );
  }

  async claimWeekly(parentId: string, weekEnding: string, kids: number): Promise<boolean> {
    const res = await this.db
      .from('weekly_reports')
      .upsert(
        { parent_id: parentId, week_ending: weekEnding, kids },
        { onConflict: 'parent_id,week_ending', ignoreDuplicates: true },
      )
      .select('parent_id');
    return (check(res, 'weekly_reports.insert') ?? []).length > 0;
  }

  async releaseWeekly(parentId: string, weekEnding: string): Promise<void> {
    const res = await this.db
      .from('weekly_reports')
      .delete()
      .eq('parent_id', parentId)
      .eq('week_ending', weekEnding);
    check(res, 'weekly_reports.delete');
  }

  async parentEmail(parentId: string): Promise<string | null> {
    const { data, error } = await this.db.auth.admin.getUserById(parentId);
    if (error) throw new Error(`auth.getUser: ${error.message}`);
    return data.user?.email ?? null;
  }

  async activeKids(parentId: string): Promise<KidRef[]> {
    const res = await this.db
      .from('profiles')
      .select('id, display_name')
      .eq('parent_id', parentId)
      .eq('role', 'kid')
      .is('deactivated_at', null)
      .order('created_at');
    const rows = (check(res, 'profiles.kids') ?? []) as {
      id: string;
      display_name: string | null;
    }[];
    return rows.map((r) => ({ id: r.id, first_name: r.display_name }));
  }

  async kidWeek(kidIds: string[], since: Date, until: Date): Promise<KidWeekData[]> {
    // One row per kid, aggregated in SQL: no page of view rows can cut the totals short.
    const res = await this.db.rpc('weekly_kid_summary', {
      p_kids: kidIds,
      p_since: since.toISOString(),
      p_until: until.toISOString(),
    });
    const rows = (check(res, 'weekly_kid_summary') ?? []) as Record<string, unknown>[];
    return rows.map((r) => ({
      kid_id: String(r.kid_id),
      lessons_total: Number(r.lessons_total),
      lessons_completed: Number(r.lessons_completed),
      avg_grade_pct: num(r.avg_grade_pct),
      lessons_completed_week: Number(r.lessons_completed_week),
      exam_pcts_week: Array.isArray(r.exam_pcts_week) ? r.exam_pcts_week.map(Number) : [],
    }));
  }

  async weeklyBatchSize(): Promise<number | null> {
    const res = await this.db
      .from('app_settings')
      .select('value')
      .eq('key', 'weekly_report.batch_size')
      .maybeSingle();
    const row = check(res, 'app_settings.weekly') as { value: unknown } | null;
    return typeof row?.value === 'number' ? row.value : null;
  }

  async featureOn(name: NotifySwitch): Promise<boolean> {
    const res = await this.db.from('app_settings').select('key, value').eq('key', featureKey(name));
    const rows = (check(res, 'app_settings.feature') ?? []) as AppSettingRow[];
    return isFeatureOn(readFeatureSwitches(rows), name);
  }
}
