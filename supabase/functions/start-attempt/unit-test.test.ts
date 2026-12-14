// End-of-unit tests (W66c, docs/adr/0067): an exam of a section, not of a lesson. Access follows
// the section (can_access_section: live, the kid's year, the free period); marking, deadlines,
// attempts and solutions follow the lesson exam rules.
import assert from 'node:assert/strict';
import { attemptReviewResponse, startAttemptResponse } from '@ig-skool/shared';
import { spec as review } from '../get-attempt-review/logic.ts';
import { call, setup, type TestEnv } from '../_shared/testing/fakes.ts';
import { LEARN } from '../_shared/testing/fake_learning.ts';
import { KID1, KID3, registerKid3, start, submit } from '../_shared/testing/learning_calls.ts';
import { spec } from './logic.ts';

function unitEnv(): TestEnv {
  const env = setup();
  // qNum and qExact are in exam1 too: a question reused with "reuse": true.
  env.learning.links.set(LEARN.unitTest, [
    { question_id: LEARN.qNum, position: 1, marks: 2 },
    { question_id: LEARN.qExact, position: 2, marks: 3 },
  ]);
  return env;
}

const wrong = [{ question_id: LEARN.qNum, answer: { text: '0.5' } }];

Deno.test('unit test: a kid of the year starts it with a deadline and no keys', async () => {
  const env = unitEnv();
  const data = startAttemptResponse.parse(await start(env, LEARN.unitTest));
  assert.equal(data.max_attempts, 2);
  assert.equal(data.attempt.max_score, 5);
  assert.ok(data.attempt.deadline_at);
  assert.deepEqual(
    data.questions.map((q) => q.question_id),
    [LEARN.qNum, LEARN.qExact],
  );
  assert.ok(!JSON.stringify(data).includes('answer_key'));
  const again = startAttemptResponse.parse(await start(env, LEARN.unitTest));
  assert.equal(again.resumed, true, 'a repeated call resumes the same attempt');
  assert.equal(env.learning.attempts.length, 1);
});

Deno.test(
  'unit test: refused for a section of another year or not live, and when not published',
  async () => {
    const env = unitEnv();
    const closed = await call(spec, env, KID1, { assessment_id: LEARN.closedUnitTest });
    assert.deepEqual([closed.status, closed.body.error?.code], [403, 'forbidden']);
    env.learning.assessments.get(LEARN.unitTest)!.published = false;
    const hidden = await call(spec, env, KID1, { assessment_id: LEARN.unitTest });
    assert.equal(hidden.body.error?.code, 'not_found');
    const quiz = await call(spec, env, KID1, { assessment_id: LEARN.sectionQuiz });
    assert.equal(quiz.body.error?.code, 'not_found', 'a section quiz is not a unit test');
    assert.equal(env.learning.attempts.length, 0);
  },
);

Deno.test('unit test: two attempts at most; solutions only after the last one', async () => {
  const env = unitEnv();
  const first = await start(env, LEARN.unitTest);
  assert.equal((await submit(env, first.attempt.id, wrong)).status, 200);
  const early = attemptReviewResponse.parse(
    (await call(review, env, KID1, { attempt_id: first.attempt.id })).body.data,
  );
  assert.equal(early.solutions_open, false);
  assert.ok(early.questions.every((q) => q.solution_md === undefined));
  const second = await start(env, LEARN.unitTest);
  assert.equal((await submit(env, second.attempt.id, wrong)).status, 200);
  const third = await call(spec, env, KID1, { assessment_id: LEARN.unitTest });
  assert.equal(third.body.error?.code, 'conflict', 'no attempts left');
  const last = attemptReviewResponse.parse(
    (await call(review, env, KID1, { attempt_id: second.attempt.id })).body.data,
  );
  assert.equal(last.solutions_open, true);
  // exam1 (which holds the same questions) is not finished: their keys stay hidden (W35).
  assert.ok(last.questions.every((q) => q.solution_md === undefined));
});

Deno.test(
  'unit test: full marks opens the solutions; the teacher sees them; other families do not',
  async () => {
    const env = unitEnv();
    env.learning.links.set(LEARN.unitTest, [{ question_id: LEARN.qMcq, position: 1, marks: 1 }]);
    env.learning.links.set(LEARN.exam1, [{ question_id: LEARN.qExact, position: 1, marks: 3 }]);
    const { attempt } = await start(env, LEARN.unitTest);
    const done = await submit(env, attempt.id, [
      { question_id: LEARN.qMcq, answer: { choice: 'b' } },
    ]);
    assert.equal(done.status, 200);
    const mine = attemptReviewResponse.parse(
      (await call(review, env, KID1, { attempt_id: attempt.id })).body.data,
    );
    assert.equal(mine.attempt.score, 1);
    assert.equal(mine.questions[0]?.solution_md, '$2+2=4$');
    assert.equal((await call(review, env, 'teacher:aal2', { attempt_id: attempt.id })).status, 200);
    assert.equal((await call(review, env, 'parent1:aal2', { attempt_id: attempt.id })).status, 200);
    for (const token of ['parent2:aal2', KID3]) {
      if (token === KID3) registerKid3(env);
      const other = await call(review, env, token, { attempt_id: attempt.id });
      assert.equal(other.body.error?.code, 'not_found', token);
    }
    const theirs = await call(spec, env, KID3, { assessment_id: LEARN.unitTest });
    assert.equal(theirs.status, 200, 'kid3 starts their own attempt, not kid1s');
    assert.notEqual((theirs.body.data as { attempt: { id: string } }).attempt.id, attempt.id);
    },
);
