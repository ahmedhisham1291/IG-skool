import assert from 'node:assert/strict';
import { summariseKid, weeklyEmail } from './week.ts';

// The weekly email reads its grades by the one rule of packages/shared (docs/adr/0099), as the
// phone and the panel show them: 99.5 is 99%, never full marks before they are reached.

const KID = { id: '00000000-0000-4000-8000-000000000001', first_name: 'Nour' };

function summary(avgGrade: number | null, exams: number[]) {
  return summariseKid(KID, {
    kid_id: KID.id,
    lessons_total: 12,
    lessons_completed: 5,
    avg_grade_pct: avgGrade,
    lessons_completed_week: 2,
    exam_pcts_week: exams,
  });
}

Deno.test('an average of 99.5 reads 99% in the summary and the email', () => {
  const s = summary(99.5, [99, 100]);
  assert.equal(s.avg_grade_pct, 99);
  assert.equal(s.avg_exam_pct_week, 99);
  const { text } = weeklyEmail(
    'IG Skoool',
    new Date('2026-11-30T00:00:00Z'),
    new Date('2026-12-06T16:05:00Z'),
    [s],
  );
  assert.match(text, /Exams submitted this week: 2, average 99%/);
  assert.match(text, /5 of 12 completed, average chapter exam grade 99%/);
  assert.doesNotMatch(text, /100%/);
});

Deno.test('full marks read 100%, and no grade stays without a number', () => {
  const s = summary(100, [100, 100]);
  assert.equal(s.avg_grade_pct, 100);
  assert.equal(s.avg_exam_pct_week, 100);
  const none = summary(null, []);
  assert.equal(none.avg_grade_pct, null);
  assert.equal(none.avg_exam_pct_week, null);
});
