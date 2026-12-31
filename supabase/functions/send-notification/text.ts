// The text of each notification. Parents read a kid's first name and numbers, never a username;
// lesson and exam titles are content. Data holds ids only.
import { type AccountNoticeKind, type NotificationData, wholePercent } from '@ig-skool/shared';
import type {
  EventContext,
  NewNotification,
  NotificationEvent,
  Recipient,
} from '../_shared/notify_ports.ts';

/** A whole-number percentage, or null when there is no score. */
export function percent(score: number | null, max: number | null): number | null {
  if (score === null || max === null || max <= 0) return null;
  return wholePercent((100 * score) / max);
}

function quoted(title: string): string {
  return `“${title.trim()}”`;
}

function kidName(r: Recipient): string {
  return r.kid_first_name?.trim() || 'Your child';
}

const NOT_YOU = 'If this was not you, reset your password now and contact us.';

/** News about the person's own account: what happened, never a code or a link that acts. */
const ACCOUNT_NOTICES: Record<AccountNoticeKind, { title: string; body: string }> = {
  password_changed: {
    title: 'Password changed',
    body: `Your password was changed, and every other device was signed out. ${NOT_YOU}`,
  },
  number_changed: {
    title: 'WhatsApp number changed',
    body: `Your account has a new WhatsApp number. ${NOT_YOU}`,
  },
  email_changed: {
    title: 'Email address changed',
    body: `Your account has a new email address. ${NOT_YOU}`,
  },
  new_device: {
    title: 'Signed in on a new device',
    body: `Your account was opened on a device we have not seen before, and signed out everywhere else. ${NOT_YOU}`,
  },
};

/** The same news as an email, sent whatever the notification switches say. */
export function accountEmail(appName: string, kind: AccountNoticeKind) {
  const { title, body } = ACCOUNT_NOTICES[kind];
  return { subject: `${appName}: ${title.toLowerCase()}`, text: body };
}

function textFor(app: string, ctx: EventContext, r: Recipient): { title: string; body: string } {
  const forParent = r.recipient === 'parent';
  switch (ctx.kind) {
    case 'lesson_published':
      return { title: 'New lesson', body: `${quoted(ctx.lesson_title)} is ready to watch.` };
    case 'attachment_added':
      return {
        title: 'New file',
        body: forParent
          ? `A file was added for ${kidName(r)} in ${quoted(ctx.lesson_title)}.`
          : `A file was added to ${quoted(ctx.lesson_title)}.`,
      };
    case 'exam_result': {
      const pct = percent(ctx.score, ctx.max_score);
      const exam = quoted(ctx.exam_title);
      if (pct === null)
        return {
          title: 'Exam submitted',
          body: forParent ? `${kidName(r)} submitted ${exam}.` : `You submitted ${exam}.`,
        };
      return {
        title: 'Exam result',
        body: forParent
          ? `${kidName(r)} scored ${pct}% in ${exam}.`
          : `You scored ${pct}% in ${exam}.`,
      };
    }
    case 'kid_signed_in':
      return { title: 'New device', body: `${kidName(r)} signed in on a new device.` };
    case 'kid_added':
      return {
        title: 'Child added',
        body: `An administrator of ${app} added ${kidName(r)} to your account.`,
      };
    case 'kid_code_made':
      return {
        title: 'Sign-in code',
        body: `An administrator of ${app} made a sign-in code for ${kidName(r)}. An unused code of yours stops working.`,
      };
    case 'gift_reached':
      return {
        title: 'Gift reached',
        body: `${kidName(r)} has earned the points for the gift you promised.`,
      };
    default:
      return ACCOUNT_NOTICES[ctx.kind];
  }
}

function dataFor(ctx: EventContext, r: Recipient): NotificationData {
  const kid = r.recipient === 'parent' && r.kid_id ? { kid_id: r.kid_id } : {};
  switch (ctx.kind) {
    case 'lesson_published':
      return { lesson_id: ctx.lesson_id };
    case 'attachment_added':
      return { lesson_id: ctx.lesson_id, attachment_id: ctx.attachment_id, ...kid };
    case 'exam_result':
      return {
        attempt_id: ctx.attempt_id,
        ...(ctx.lesson_id ? { lesson_id: ctx.lesson_id } : {}),
        ...kid,
      };
    case 'kid_signed_in':
    case 'kid_added':
    case 'kid_code_made':
    case 'gift_reached':
      return { kid_id: ctx.kid_id };
    default:
      return {};
  }
}

/** One inbox row per recipient. The dedupe key makes a repeated event write nothing new. */
export function buildNotifications(
  app: string,
  event: NotificationEvent,
  ctx: EventContext,
  recipients: Recipient[],
): NewNotification[] {
  const seen = new Set<string>();
  const rows: NewNotification[] = [];
  for (const r of recipients) {
    if (seen.has(r.user_id)) continue;
    seen.add(r.user_id);
    rows.push({
      user_id: r.user_id,
      kind: event.kind,
      ...textFor(app, ctx, r),
      data: dataFor(ctx, r),
      dedupe_key: `${event.kind}:${event.entity_id}`,
    });
  }
  return rows;
}
