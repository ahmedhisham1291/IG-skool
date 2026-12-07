// Mock notifications for the gallery and the tests. Made-up ids and text.
import type { NotificationRow } from '@ig-skool/shared';

export const SAMPLE_INBOX_NOW = new Date('2026-12-06T16:00:00Z');

const id = (n: number) => `00000000-0000-4000-8000-0000000006${String(n).padStart(2, '0')}`;
const KID = '00000000-0000-4000-8000-0000000000a1';

export const sampleParentInbox: NotificationRow[] = [
  {
    id: id(1),
    kind: 'exam_result',
    title: 'Laila finished the Percentages exam',
    body: 'She scored 88%. Open it to see each answer and the worked solutions.',
    data: { kid_id: KID, attempt_id: '00000000-0000-4000-8000-000000000301' },
    read_at: null,
    created_at: '2026-12-06T14:10:00Z',
  },
  {
    id: id(2),
    kind: 'attachment_added',
    title: 'A new file for Laila',
    body: 'Her teacher added “Percentages practice sheet” to Percentages.',
    data: { kid_id: KID, lesson_id: '00000000-0000-4000-8000-000000000203' },
    read_at: null,
    created_at: '2026-12-05T09:30:00Z',
  },
  {
    id: id(3),
    kind: 'exam_result',
    title: 'Omar finished the Fractions exam',
    body: 'He scored 72%.',
    data: {
      kid_id: '00000000-0000-4000-8000-0000000000a2',
      attempt_id: '00000000-0000-4000-8000-000000000304',
    },
    read_at: '2026-12-02T19:00:00Z',
    created_at: '2026-12-02T18:40:00Z',
  },
  {
    id: id(6),
    kind: 'kid_signed_in',
    title: 'New device',
    body: 'Laila signed in on a new device.',
    data: { kid_id: KID },
    read_at: '2026-12-01T19:00:00Z',
    created_at: '2026-12-01T18:30:00Z',
  },
];

export const sampleKidInbox: NotificationRow[] = [
  {
    id: id(4),
    kind: 'lesson_published',
    title: 'New lesson: Standard form',
    body: 'Write very large and very small numbers the short way.',
    data: { lesson_id: '00000000-0000-4000-8000-000000000204' },
    read_at: null,
    created_at: '2026-12-06T12:00:00Z',
  },
  {
    id: id(5),
    kind: 'exam_result',
    title: 'Your Percentages exam result',
    body: 'You scored 88%. See which answers were right.',
    data: { attempt_id: '00000000-0000-4000-8000-000000000301' },
    read_at: '2026-12-04T17:00:00Z',
    created_at: '2026-12-04T16:10:00Z',
  },
];
