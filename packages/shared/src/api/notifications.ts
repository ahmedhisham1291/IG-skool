// Notifications (W18): the client calls for push tokens, the inbox and preferences (SQL functions
// called with `supabase.rpc(...)`), the data a push carries, and the requests and answers of the
// scheduled functions send-notification and weekly-report. The rules live in SQL
// (supabase/migrations/*_notification*.sql) and in the functions; these schemas describe them.
import { z } from 'zod';

/** Names of the SQL functions, for `supabase.rpc(NOTIFICATIONS_RPC.registerPushToken, args)`. */
export const NOTIFICATIONS_RPC = {
  registerPushToken: 'register_push_token',
  unregisterPushToken: 'unregister_push_token',
  list: 'my_notifications',
  unreadCount: 'unread_notification_count',
  markRead: 'mark_notifications_read',
  getPrefs: 'my_notification_prefs',
  setPrefs: 'set_notification_prefs',
} as const;

/** Error code the client calls raise on a weak session or without a user. */
export const NOTIFICATIONS_FORBIDDEN_SQLSTATE = '42501';
/** Error code for a bad argument (not an Expo token, a page too big, too many ids). */
export const NOTIFICATIONS_BAD_ARGUMENT_SQLSTATE = '22023';

export const MAX_NOTIFICATIONS_PAGE = 100;
export const DEFAULT_NOTIFICATIONS_PAGE = 30;
export const MAX_MARK_READ_IDS = 200;

export const NOTIFICATION_KINDS = [
  'lesson_published',
  'attachment_added',
  'exam_result',
  'kid_signed_in',
  'kid_added',
  'kid_code_made',
  'password_changed',
  'number_changed',
  'email_changed',
  'new_device',
] as const;
/** News about the person's own account, told by email as well (docs/adr/0131). */
export const ACCOUNT_NOTICE_KINDS = [
  'password_changed',
  'number_changed',
  'email_changed',
  'new_device',
] as const;
export type AccountNoticeKind = (typeof ACCOUNT_NOTICE_KINDS)[number];
export function isAccountNotice(kind: NotificationKind): kind is AccountNoticeKind {
  return (ACCOUNT_NOTICE_KINDS as readonly string[]).includes(kind);
}
export const notificationKindSchema = z.enum(NOTIFICATION_KINDS);
export type NotificationKind = z.infer<typeof notificationKindSchema>;

/**
 * The kinds this build can show, for `p_kinds`: the server then sends no other. Without it the
 * server sends the kinds of the first builds only (docs/adr/0130).
 */
const knownKinds = z.array(z.string().max(40)).max(50).optional();

/** Same rule as register_push_token() in SQL. */
export const expoPushTokenSchema = z
  .string()
  .regex(/^Expo(nent)?PushToken\[[A-Za-z0-9_-]{1,200}\]$/);
export const pushPlatformSchema = z.enum(['ios', 'android']);

// Arguments (strict: unknown fields refused) -------------------------------------------------

export const registerPushTokenArgs = z.strictObject({
  p_token: expoPushTokenSchema,
  p_platform: pushPlatformSchema,
});
export const unregisterPushTokenArgs = z.strictObject({ p_token: z.string().min(1).max(300) });
export const listNotificationsArgs = z.strictObject({
  p_limit: z.number().int().min(1).max(MAX_NOTIFICATIONS_PAGE).optional(),
  /** Pages back: pass the created_at of the last row of the previous page. */
  p_before: z.iso.datetime({ offset: true }).optional(),
  p_kinds: knownKinds,
});
export const markNotificationsReadArgs = z.strictObject({
  /** Leave out to mark every notification read. */
  p_ids: z.array(z.uuid()).min(1).max(MAX_MARK_READ_IDS).optional(),
});
export const setNotificationPrefsArgs = z
  .strictObject({ p_push: z.boolean().optional(), p_weekly_email: z.boolean().optional() })
  .refine((v) => v.p_push !== undefined || v.p_weekly_email !== undefined, {
    message: 'Change at least one preference.',
  });

export type RegisterPushTokenArgs = z.infer<typeof registerPushTokenArgs>;
export type ListNotificationsArgs = z.infer<typeof listNotificationsArgs>;
export type MarkNotificationsReadArgs = z.infer<typeof markNotificationsReadArgs>;
export type SetNotificationPrefsArgs = z.infer<typeof setNotificationPrefsArgs>;

// Rows -------------------------------------------------------------------------------------------

/** Ids a notification points at, for the deep link. Ids only: no names or other personal data. */
export const notificationDataSchema = z.object({
  lesson_id: z.uuid().optional(),
  attachment_id: z.uuid().optional(),
  attempt_id: z.uuid().optional(),
  /** The kid a parent's notification is about. */
  kid_id: z.uuid().optional(),
});
export type NotificationData = z.infer<typeof notificationDataSchema>;

/** my_notifications: one row per notification, newest first. */
export const notificationRow = z.object({
  id: z.uuid(),
  kind: notificationKindSchema,
  title: z.string(),
  body: z.string(),
  data: notificationDataSchema,
  read_at: z.string().nullable(),
  created_at: z.string(),
});
export type NotificationRow = z.infer<typeof notificationRow>;

const anyKind = z.object({ kind: z.string() });

/**
 * A page of the inbox. A row of a kind this build does not know is left out instead of failing
 * the page, so a new kind can never close the inbox of an older app; a known kind stays strict.
 */
export const notificationList = z.array(z.unknown()).transform((rows, ctx): NotificationRow[] => {
  const known = rows.filter((row) => {
    const named = anyKind.safeParse(row);
    return !named.success || notificationKindSchema.safeParse(named.data.kind).success;
  });
  const parsed = z.array(notificationRow).safeParse(known);
  if (parsed.success) return parsed.data;
  ctx.addIssue({ code: 'custom', message: 'Not an inbox row.' });
  return z.NEVER;
});

/** my_notification_prefs and set_notification_prefs: one row. */
export const notificationPrefsRow = z.object({ push: z.boolean(), weekly_email: z.boolean() });
export type NotificationPrefs = z.infer<typeof notificationPrefsRow>;

/** The `data` of a push as the phone app receives it: open the inbox item it names. */
export const pushDataSchema = notificationDataSchema.extend({
  notification_id: z.uuid(),
  kind: notificationKindSchema,
});
export type PushData = z.infer<typeof pushDataSchema>;

// Scheduled functions (called by pg_cron with the cron secret, never by the apps) ---------------

export const sendNotificationRequest = z.strictObject({
  max_events: z.number().int().min(1).max(200).optional(),
});
export const sendNotificationResponse = z.object({
  events: z.number().int().min(0),
  failed_events: z.number().int().min(0),
  /** Claimed events handed back untouched because the run ran out of time (docs/adr/0089). */
  events_released: z.number().int().min(0),
  /** Events stuck at their last try with no run left to finish them, now closed unsent. */
  events_abandoned: z.number().int().min(0),
  notifications: z.number().int().min(0),
  pushes_sent: z.number().int().min(0),
  push_errors: z.number().int().min(0),
  /** Pushes not tried because the run budget was used up; their inbox rows are stored. */
  pushes_skipped: z.number().int().min(0),
  receipts_checked: z.number().int().min(0),
  tokens_removed: z.number().int().min(0),
});

export const weeklyReportRequest = z.strictObject({
  max_parents: z.number().int().min(1).max(500).optional(),
  /** Run outside Sunday 18:00 to 21:00 Cairo time (a manual run); still once per parent and week. */
  force: z.boolean().optional(),
});
export const weeklyReportResponse = z.object({
  status: z.enum(['done', 'outside_window', 'email_off', 'switched_off']),
  /** The Sunday (Cairo date) the week ends on. */
  week_ending: z.string(),
  sent: z.number().int().min(0),
  failed: z.number().int().min(0),
  /** True when the run stopped at max_parents: the next scheduled run continues. */
  more: z.boolean(),
});

export type SendNotificationResponse = z.infer<typeof sendNotificationResponse>;
export type WeeklyReportResponse = z.infer<typeof weeklyReportResponse>;

/** One kid's week in the weekly report: a first name and numbers only. */
export interface KidWeekSummary {
  first_name: string;
  lessons_completed_week: number;
  exams_submitted_week: number;
  /** Average percentage of the exams submitted this week; null when none. */
  avg_exam_pct_week: number | null;
  lessons_completed_total: number;
  lessons_total: number;
  /** Average lesson grade over all live lessons with a grade; null when none. */
  avg_grade_pct: number | null;
}
