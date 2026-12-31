import assert from 'node:assert/strict';
import { isAccountNotice, NOTIFICATION_KINDS, type NotificationKind } from '@ig-skool/shared';
import type { EventContext, Recipient } from '../_shared/notify_ports.ts';
import { buildNotifications } from './text.ts';

// A parent's inbox row about a child is deleted with the child by the id in its data
// (notifications.kid_id): a row that names a child without the id would outlive the child.

const KID = '00000000-0000-4000-8000-000000000001';
const PARENT = '00000000-0000-4000-8000-000000000002';
const ENTITY = '00000000-0000-4000-8000-000000000003';

function contextOf(kind: NotificationKind): EventContext {
  if (isAccountNotice(kind)) return { kind };
  switch (kind) {
    case 'lesson_published':
      return { kind, lesson_id: ENTITY, lesson_title: 'Fractions' };
    case 'attachment_added':
      return { kind, attachment_id: ENTITY, lesson_id: ENTITY, lesson_title: 'Fractions' };
    case 'exam_result':
      return {
        kind,
        attempt_id: ENTITY,
        lesson_id: null,
        exam_title: 'Exam',
        score: 7,
        max_score: 20,
      };
    default:
      return { kind, kid_id: KID };
  }
}

Deno.test('every row that names a child carries the id of that child', () => {
  const recipients: Recipient[] = [
    { user_id: PARENT, recipient: 'parent', kid_id: KID, kid_first_name: 'Nour' },
  ];
  const naming: NotificationKind[] = [];
  for (const kind of NOTIFICATION_KINDS) {
    const event = { id: ENTITY, kind, entity_id: ENTITY, tries: 1 };
    const [row] = buildNotifications('IG-Skool', event, contextOf(kind), recipients);
    assert.ok(row);
    if (!`${row.title} ${row.body}`.includes('Nour')) continue;
    naming.push(kind);
    assert.equal(row.data.kid_id, KID, kind);
  }
  assert.deepEqual(naming.sort(), [
    'attachment_added',
    'exam_result',
    'gift_reached',
    'kid_added',
    'kid_code_made',
    'kid_signed_in',
  ]);
});
