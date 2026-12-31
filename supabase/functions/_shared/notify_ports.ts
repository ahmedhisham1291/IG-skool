// The data the scheduled functions send-notification and weekly-report need (W18), as one small
// interface. `supabase_notify.ts` implements it with the service role; `testing/fake_notify.ts`
// in memory.
import type { AccountNoticeKind, NotificationData, NotificationKind } from '@ig-skool/shared';

/** claim_notification_events() in SQL takes only events with fewer tries than this. */
export const MAX_EVENT_CLAIMS = 5;

export interface NotificationEvent {
  id: string;
  kind: NotificationKind;
  entity_id: string;
  /** Tries so far, this one included. */
  tries: number;
}

/**
 * A recipient from notification_audience() in SQL: the kid, the parent of the kid, or for news
 * about an account the person themself.
 */
export interface Recipient {
  user_id: string;
  recipient: 'kid' | 'parent' | 'self';
  kid_id: string | null;
  kid_first_name: string | null;
}

/** What the text of a notification needs. Content titles only; no personal data. */
export type EventContext =
  | { kind: 'lesson_published'; lesson_id: string; lesson_title: string }
  | { kind: 'attachment_added'; attachment_id: string; lesson_id: string; lesson_title: string }
  | {
      kind: 'exam_result';
      attempt_id: string;
      lesson_id: string | null;
      exam_title: string;
      score: number | null;
      max_score: number | null;
    }
  | { kind: 'kid_signed_in' | 'kid_added' | 'kid_code_made' | 'gift_reached'; kid_id: string }
  | { kind: AccountNoticeKind };

export interface NewNotification {
  user_id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  data: NotificationData;
  dedupe_key: string;
}

export interface StoredNotification extends NewNotification {
  id: string;
}

export interface PushTokenRow {
  user_id: string;
  token: string;
}

export interface PushTicketRow {
  ticket_id: string;
  user_id: string;
  token: string;
  created_at: string;
}

export interface KidRef {
  id: string;
  first_name: string | null;
}

/** One kid's numbers for the weekly report, from the W13 views (docs/adr/0008). */
export interface KidWeekData {
  kid_id: string;
  /** Live lessons and completed ones (v_lesson_progress). */
  lessons_total: number;
  lessons_completed: number;
  /** Average lesson grade (best submitted exam) over live lessons with a grade; null when none. */
  avg_grade_pct: number | null;
  /** Lessons completed in the week (v_lesson_progress.completed_at). */
  lessons_completed_week: number;
  /** Percentages of the exams submitted in the week (v_attempt_history, counts_for_grade). */
  exam_pcts_week: number[];
}

/** The feature switches the scheduled notification functions obey. */
export type NotifySwitch = 'notifications' | 'weekly_email';

export interface NotifyStore {
  /** claim_notification_events() in SQL. */
  claimEvents(limit: number): Promise<NotificationEvent[]>;
  /** Null when the lesson, attachment or attempt is gone. */
  eventContext(event: NotificationEvent): Promise<EventContext | null>;
  /** The whole of notification_audience() in SQL, as of one moment. */
  audience(event: NotificationEvent): Promise<Recipient[]>;
  /** Inserts the rows; a row whose (user_id, dedupe_key) exists is skipped. Returns the new ones. */
  insertNotifications(rows: NewNotification[]): Promise<StoredNotification[]>;
  /** The users among these whose push preference is not off. */
  pushAllowed(userIds: string[]): Promise<Set<string>>;
  pushTokens(userIds: string[]): Promise<PushTokenRow[]>;
  /** Deletes these tokens for every user. Returns how many rows went. */
  removeTokens(tokens: string[]): Promise<number>;
  saveTickets(rows: Omit<PushTicketRow, 'created_at'>[]): Promise<void>;
  /** Tickets created at or before `before`, oldest first. */
  dueTickets(before: Date, limit: number): Promise<PushTicketRow[]>;
  deleteTickets(ticketIds: string[]): Promise<void>;
  /** Ends an event: processed when `error` is null or `giveUp`; otherwise left for a retry. */
  finishEvent(id: string, error: string | null, giveUp: boolean): Promise<void>;
  /** Hands a claimed event back: unclaimed, and its try not counted (docs/adr/0089). */
  releaseEvent(event: NotificationEvent): Promise<void>;
  /**
   * Closes, unsent and with this error, the events at their last try that are still open and were
   * claimed before this time: no claim takes them again. Returns how many.
   */
  closeAbandonedEvents(claimedBefore: Date, error: string): Promise<number>;
  /** Deletes events processed before this time. */
  pruneEvents(before: Date): Promise<void>;

  /** weekly_report_candidates() in SQL. */
  weeklyCandidates(weekEnding: string, limit: number): Promise<string[]>;
  /** Records the report; false when it is already recorded (another run sent it). */
  claimWeekly(parentId: string, weekEnding: string, kids: number): Promise<boolean>;
  releaseWeekly(parentId: string, weekEnding: string): Promise<void>;
  parentEmail(parentId: string): Promise<string | null>;
  activeKids(parentId: string): Promise<KidRef[]>;
  kidWeek(kidIds: string[], since: Date, until: Date): Promise<KidWeekData[]>;
  /** app_settings `weekly_report.batch_size`: parents per run; null when unset. */
  weeklyBatchSize(): Promise<number | null>;
  /** The `feature.<name>` switch of app_settings; default on (FEATURE_DEFAULTS). */
  featureOn(name: NotifySwitch): Promise<boolean>;
}
