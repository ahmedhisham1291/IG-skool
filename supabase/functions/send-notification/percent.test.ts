import assert from 'node:assert/strict';
import { buildNotifications, percent } from './text.ts';

// An exam result reads its score by the one rule of packages/shared (docs/adr/0099), as the
// phone and the panel show it: 199 of 200 is 99%, never full marks before they are reached.

const KID = '00000000-0000-4000-8000-000000000001';
const PARENT = '00000000-0000-4000-8000-000000000002';

function bodies(score: number, max: number): string[] {
  return buildNotifications(
    'IG-Skool',
    { id: KID, kind: 'exam_result', entity_id: KID, tries: 1 },
    {
      kind: 'exam_result',
      attempt_id: KID,
      lesson_id: null,
      exam_title: 'Fractions exam',
      score,
      max_score: max,
    },
    [
      { user_id: KID, recipient: 'kid', kid_id: KID, kid_first_name: 'Nour' },
      {
        user_id: PARENT,
        recipient: 'parent',
        kid_id: KID,
        kid_first_name: 'Nour',
      },
    ],
  ).map((row) => row.body);
}

Deno.test('an exam score of 99.5% reads 99%, for the kid and the parent', () => {
  assert.equal(percent(199, 200), 99);
  assert.deepEqual(bodies(199, 200), [
    'You scored 99% in “Fractions exam”.',
    'Nour scored 99% in “Fractions exam”.',
  ]);
});

Deno.test('full marks read 100%, and no score stays without a number', () => {
  assert.equal(percent(200, 200), 100);
  assert.equal(percent(null, 200), null);
  assert.equal(percent(5, 0), null);
  assert.deepEqual(bodies(30, 30), [
    'You scored 100% in “Fractions exam”.',
    'Nour scored 100% in “Fractions exam”.',
  ]);
});
