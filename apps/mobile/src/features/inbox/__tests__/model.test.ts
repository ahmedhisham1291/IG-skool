import { strings } from '@/strings';
import { createSeenSet, pushAction } from '../model/openPush';
import { canAsk, pushSetting, pushToggle, toPushPermission } from '../model/permission';
import {
  MAX_DISMISSALS,
  dismissed,
  localDay,
  shouldOffer,
  startRecord,
  type PromptRecord,
} from '../model/prompt';
import { markRowsRead, readPushData, rowTime } from '../model/rows';
import { inboxRoutes, notificationTarget } from '../model/targets';
import { sampleParentInbox } from '../model/samples';

const KID = '00000000-0000-4000-8000-0000000000a1';
const ATTEMPT = '00000000-0000-4000-8000-000000000301';
const LESSON = '00000000-0000-4000-8000-000000000204';
const NOTE = '00000000-0000-4000-8000-000000000601';

describe('push permission', () => {
  it('reduces the system answer to what the app acts on', () => {
    expect(toPushPermission({ status: 'granted', canAskAgain: true })).toBe('granted');
    expect(toPushPermission({ status: 'undetermined', canAskAgain: true })).toBe('undetermined');
    expect(toPushPermission({ status: 'denied', canAskAgain: true })).toBe('denied');
    expect(toPushPermission({ status: 'denied', canAskAgain: false })).toBe('blocked');
    expect(toPushPermission({ status: 'undetermined', canAskAgain: false })).toBe('blocked');
    // iOS provisional delivery counts as allowed.
    expect(toPushPermission({ status: 'denied', canAskAgain: true, ios: { status: 3 } })).toBe(
      'granted',
    );
    expect(canAsk('undetermined')).toBe(true);
    expect(canAsk('denied')).toBe(true);
    expect(canAsk('blocked')).toBe(false);
    expect(canAsk('granted')).toBe(false);
    expect(canAsk('unsupported')).toBe(false);
  });

  it('reads the settings switch from the phone and the saved preference', () => {
    expect(pushSetting('granted', true)).toEqual({ kind: 'on' });
    expect(pushSetting('granted', false)).toEqual({ kind: 'off' });
    expect(pushSetting('undetermined', true)).toEqual({ kind: 'ask' });
    expect(pushSetting('blocked', true)).toEqual({ kind: 'blocked' });
    expect(pushSetting('unsupported', true)).toEqual({ kind: 'unsupported' });
  });

  it('asks the system only when turning on and it still can', () => {
    expect(pushToggle('undetermined', true)).toEqual({ save: true, request: true });
    expect(pushToggle('granted', true)).toEqual({ save: true, request: false });
    expect(pushToggle('undetermined', false)).toEqual({ save: false, request: false });
    expect(pushToggle('blocked', true)).toEqual({ save: true, request: false });
  });
});

describe('the push offer', () => {
  const day1 = new Date(2026, 11, 6, 9, 0);
  const sameDayLater = new Date(2026, 11, 6, 22, 0);
  const day2 = new Date(2026, 11, 7, 9, 0);
  const record: PromptRecord = startRecord(null, day1);
  const later = { kind: 'later_visit' } as const;
  const kidAdded = { kind: 'kid_added', name: 'Nour' } as const;

  it('starts a record on the first run and keeps a stored one', () => {
    expect(record).toEqual({ firstSeenDay: localDay(day1), dismissedAt: null, dismissals: 0 });
    expect(startRecord({ ...record, dismissals: 2 }, day2).dismissals).toBe(2);
  });

  it('never offers on the first day by itself, and does on a later day', () => {
    const base = { permission: 'undetermined' as const, record, reason: later };
    expect(shouldOffer({ ...base, now: day1 })).toBe(false);
    expect(shouldOffer({ ...base, now: sameDayLater })).toBe(false);
    expect(shouldOffer({ ...base, now: day2 })).toBe(true);
  });

  it('offers right after a child is added, even on the first day', () => {
    expect(shouldOffer({ permission: 'undetermined', record, now: day1, reason: kidAdded })).toBe(
      true,
    );
  });

  it('does not offer when push is on, blocked or unavailable', () => {
    for (const permission of ['granted', 'blocked', 'unsupported'] as const) {
      expect(shouldOffer({ permission, record, now: day2, reason: kidAdded })).toBe(false);
    }
  });

  it('waits two weeks after "Not now" and stops after three', () => {
    const once = dismissed(record, day2);
    expect(once.dismissals).toBe(1);
    const base = { permission: 'denied' as const, record: once, reason: later };
    expect(shouldOffer({ ...base, now: new Date(2026, 11, 20, 8, 0) })).toBe(false);
    expect(shouldOffer({ ...base, now: new Date(2026, 11, 21, 10, 0) })).toBe(true);
    const many = { ...once, dismissals: MAX_DISMISSALS, dismissedAt: '2026-01-01T00:00:00Z' };
    expect(shouldOffer({ ...base, record: many, now: day2, reason: kidAdded })).toBe(false);
  });
});

describe('where a notification opens', () => {
  it('opens the kid’s result, lesson or nothing', () => {
    expect(notificationTarget('kid', 'exam_result', { attempt_id: ATTEMPT })).toBe(
      `/kid/results/${ATTEMPT}`,
    );
    expect(notificationTarget('kid', 'lesson_published', { lesson_id: LESSON })).toBe(
      `/kid/lesson/${LESSON}`,
    );
    expect(notificationTarget('kid', 'attachment_added', { lesson_id: LESSON })).toBe(
      `/kid/lesson/${LESSON}`,
    );
    expect(notificationTarget('kid', 'attachment_added', {})).toBeNull();
  });

  it('opens the parent’s review of the attempt, or the child', () => {
    expect(notificationTarget('parent', 'exam_result', { kid_id: KID, attempt_id: ATTEMPT })).toBe(
      `/parent/kids/${KID}/review/${ATTEMPT}`,
    );
    expect(
      notificationTarget('parent', 'attachment_added', { kid_id: KID, lesson_id: LESSON }),
    ).toBe(`/parent/kids/${KID}`);
    expect(notificationTarget('parent', 'kid_signed_in', { kid_id: KID })).toBe(
      `/parent/kids/${KID}`,
    );
    expect(notificationTarget('parent', 'exam_result', { attempt_id: ATTEMPT })).toBeNull();
    expect(notificationTarget('teacher', 'exam_result', { kid_id: KID })).toBeNull();
  });

  it('reads a tapped push and falls back to the inbox', () => {
    expect(
      pushAction('parent', {
        notification_id: NOTE,
        kind: 'exam_result',
        kid_id: KID,
        attempt_id: ATTEMPT,
      }),
    ).toEqual({
      href: `/parent/kids/${KID}/review/${ATTEMPT}`,
      notificationId: NOTE,
    });
    expect(pushAction('teacher', { notification_id: NOTE, kind: 'exam_result' })).toEqual({
      href: inboxRoutes.teacher,
      notificationId: NOTE,
    });
    expect(pushAction('kid', { kind: 'exam_result', attempt_id: '../../admin' })).toEqual({
      href: inboxRoutes.kid,
      notificationId: null,
    });
    expect(pushAction('kid', 'not an object')).toEqual({
      href: inboxRoutes.kid,
      notificationId: null,
    });
  });

  it('handles each tapped push once', () => {
    const seen = createSeenSet(2);
    expect(seen.first('a')).toBe(true);
    expect(seen.first('a')).toBe(false);
    expect(seen.first('b')).toBe(true);
    expect(seen.first('c')).toBe(true);
    expect(seen.first('a')).toBe(true);
  });
});

describe('inbox rows', () => {
  it('writes the time as today or a date', () => {
    const now = new Date(2026, 11, 6, 20, 0);
    expect(rowTime(new Date(2026, 11, 6, 9, 5).toISOString(), now)).toBe(
      strings.inbox.today('09:05'),
    );
    expect(rowTime(new Date(2026, 11, 2, 18, 40).toISOString(), now)).toBe('2 Dec, 18:40');
  });

  it('marks rows read in place', () => {
    const at = '2026-12-06T18:00:00Z';
    const unread = (rows: typeof sampleParentInbox) => rows.filter((row) => row.read_at === null);
    expect(unread(sampleParentInbox)).toHaveLength(2);
    const first = sampleParentInbox[0]?.id ?? '';
    expect(unread(markRowsRead(sampleParentInbox, [first], at))).toHaveLength(1);
    const all = markRowsRead(sampleParentInbox, null, at);
    expect(unread(all)).toHaveLength(0);
    expect(all[2]?.read_at).toBe(sampleParentInbox[2]?.read_at);
  });

  it('accepts only push data of the server’s shape', () => {
    expect(
      readPushData({ notification_id: NOTE, kind: 'lesson_published', lesson_id: LESSON }),
    ).not.toBeNull();
    expect(readPushData({ notification_id: NOTE, kind: 'other' })).toBeNull();
    expect(readPushData(null)).toBeNull();
  });
});
