import { describe, expect, it } from 'vitest';
import {
  expoPushTokenSchema,
  listNotificationsArgs,
  markNotificationsReadArgs,
  MAX_MARK_READ_IDS,
  notificationList,
  notificationRow,
  pushDataSchema,
  registerPushTokenArgs,
  sendNotificationRequest,
  setNotificationPrefsArgs,
  weeklyReportRequest,
} from './notifications.ts';

const ID = '50000000-0000-4000-8000-000000000001';

describe('notification schemas', () => {
  it('accept Expo push tokens only', () => {
    expect(expoPushTokenSchema.safeParse('ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]').success).toBe(
      true,
    );
    expect(expoPushTokenSchema.safeParse('ExpoPushToken[abc_DEF-123]').success).toBe(true);
    for (const bad of ['', 'ExponentPushToken[]', 'fcm-token', 'ExponentPushToken[a b]']) {
      expect(expoPushTokenSchema.safeParse(bad).success).toBe(false);
    }
  });

  it('refuse unknown fields in every request', () => {
    const token = 'ExponentPushToken[abc]';
    expect(registerPushTokenArgs.safeParse({ p_token: token, p_platform: 'ios' }).success).toBe(
      true,
    );
    expect(
      registerPushTokenArgs.safeParse({ p_token: token, p_platform: 'ios', p_user: ID }).success,
    ).toBe(false);
    expect(listNotificationsArgs.safeParse({ p_limit: 101 }).success).toBe(false);
    expect(sendNotificationRequest.safeParse({ user_id: ID }).success).toBe(false);
    expect(weeklyReportRequest.safeParse({ max_parents: 0 }).success).toBe(false);
  });

  it('limit the ids marked read and need one preference to change', () => {
    expect(markNotificationsReadArgs.safeParse({}).success).toBe(true);
    const many = Array.from({ length: MAX_MARK_READ_IDS + 1 }, () => ID);
    expect(markNotificationsReadArgs.safeParse({ p_ids: many }).success).toBe(false);
    expect(setNotificationPrefsArgs.safeParse({}).success).toBe(false);
    expect(setNotificationPrefsArgs.safeParse({ p_push: false }).success).toBe(true);
  });

  it('read an inbox row and a push payload', () => {
    const row = notificationRow.parse({
      id: ID,
      kind: 'exam_result',
      title: 'Exam result',
      body: 'Laila scored 80% in Fractions exam.',
      data: { attempt_id: ID, kid_id: ID },
      read_at: null,
      created_at: '2026-12-07T10:00:00+00:00',
    });
    expect(row.data.kid_id).toBe(ID);
    expect(
      pushDataSchema.safeParse({ notification_id: ID, kind: 'lesson_published' }).success,
    ).toBe(true);
    expect(pushDataSchema.safeParse({ notification_id: ID, kind: 'other' }).success).toBe(false);
  });

  it('leave out a kind this build does not know, and keep the rest of the inbox', () => {
    const row = {
      id: ID,
      kind: 'exam_result',
      title: 'Exam result',
      body: 'b',
      data: {},
      read_at: null,
      created_at: '2026-12-07T10:00:00+00:00',
    };
    // The unknown row may have any shape: it is never read.
    const page = [{ kind: 'kind_of_next_year', data: 7 }, row];
    expect(notificationList.parse(page).map((r) => r.kind)).toEqual(['exam_result']);
    expect(notificationList.parse([])).toEqual([]);
  });

  it('still refuse a broken row of a known kind, or one with no kind', () => {
    expect(notificationList.safeParse([{ kind: 'exam_result' }]).success).toBe(false);
    expect(notificationList.safeParse([{ id: ID }]).success).toBe(false);
    expect(notificationList.safeParse(null).success).toBe(false);
  });
});
