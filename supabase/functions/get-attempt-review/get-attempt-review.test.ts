import assert from 'node:assert/strict';
import { attemptReviewResponse } from '@ig-skool/shared';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { advance, call, setup, type TestEnv } from '../_shared/testing/fakes.ts';
import { LEARN } from '../_shared/testing/fake_learning.ts';
import { KID1, KID3, registerKid3, start, submit } from '../_shared/testing/learning_calls.ts';
import { spec } from './logic.ts';

abuseTests({
  spec,
  body: { attempt_id: '60000000-0000-4000-8000-000000000001' },
  goodToken: KID1,
  weakToken: 'parent1:aal1',
  wrongRoleTokens: ['editor:aal2'],
});

async function submittedExam(env: TestEnv, token = KID1): Promise<string> {
  const { attempt } = await start(env, LEARN.exam1, token);
  await submit(
    env,
    attempt.id,
    [
      { question_id: LEARN.qMcq, answer: { choice: 'a' } },
      { question_id: LEARN.qNum, answer: { text: '0.4' } },
    ],
    token,
  );
  return attempt.id;
}

Deno.test('get-attempt-review: answers, marking and solutions of every question', async () => {
  const env = setup();
  const id = await submittedExam(env);
  // A teacher always sees the solutions; the kid's view is in exam-solutions.test.ts (W32).
  const res = await call(spec, env, 'teacher:aal2', { attempt_id: id });
  const review = attemptReviewResponse.parse(res.body.data);
  assert.equal(review.attempt.status, 'submitted');
  assert.equal(review.attempt.score, 2);
  assert.equal(review.questions.length, 3);
  const [mcq, num, exact] = review.questions;
  assert.deepEqual(
    [mcq?.answer, mcq?.feedback, mcq?.correct_choice, mcq?.solution_md],
    [{ choice: 'a' }, 'incorrect', 'b', '$2+2=4$'],
  );
  assert.deepEqual([num?.is_correct, num?.marks_awarded], [true, 2]);
  assert.deepEqual([exact?.answer, exact?.feedback, exact?.marks_awarded], [null, 'no_answer', 0]);
  assert.ok(!JSON.stringify(res.body).includes('accepted'), 'answer keys stay on the server');
});

Deno.test('get-attempt-review: the parent, the teacher and an admin may read it', async () => {
  const env = setup();
  const id = await submittedExam(env);
  for (const token of ['parent1:aal2', 'teacher:aal2', 'admin:aal2']) {
    const res = await call(spec, env, token, { attempt_id: id });
    assert.equal(res.status, 200, token);
  }
});

Deno.test(
  'get-attempt-review: other families, other teachers and other kids get not_found',
  async () => {
    const env = setup();
    registerKid3(env);
    const kid3Attempt = await submittedExam(env, KID3);
    for (const token of [KID1, 'parent1:aal2', 'teacher:aal2']) {
      const res = await call(spec, env, token, { attempt_id: kid3Attempt });
      assert.equal(res.status, 404, token);
    }
    const kid1Attempt = await submittedExam(env);
    for (const token of [KID3, 'parent2:aal2']) {
      const res = await call(spec, env, token, { attempt_id: kid1Attempt });
      assert.equal(res.body.error?.code, 'not_found', token);
    }
    const unknown = await call(spec, env, 'admin:aal2', { attempt_id: crypto.randomUUID() });
    assert.equal(unknown.body.error?.code, 'not_found');
  },
);

Deno.test('get-attempt-review: an open attempt has no review until it ends', async () => {
  const env = setup();
  const { attempt } = await start(env, LEARN.exam1);
  const open = await call(spec, env, KID1, { attempt_id: attempt.id });
  assert.equal(open.status, 409);
  assert.equal(open.body.error?.code, 'conflict');
  advance(env, 1300_000);
  const late = await call(spec, env, 'parent1:aal2', { attempt_id: attempt.id });
  const review = attemptReviewResponse.parse(late.body.data);
  assert.equal(review.attempt.status, 'expired');
  assert.ok(review.questions.every((q) => q.feedback === 'no_answer'));
});

Deno.test('get-attempt-review: a repeated call answers the same', async () => {
  const env = setup();
  const id = await submittedExam(env);
  const a = await call(spec, env, KID1, { attempt_id: id });
  const b = await call(spec, env, KID1, { attempt_id: id });
  assert.deepEqual(a.body, b.body);
});

Deno.test('get-attempt-review: pictures come as signed links', async () => {
  const env = setup();
  const id = await submittedExam(env);
  const res = await call(spec, env, 'parent1:aal2', { attempt_id: id });
  const review = attemptReviewResponse.parse(res.body.data);
  assert.deepEqual(
    review.questions.map((q) => Boolean(q.image_url)),
    [false, true, true],
  );
});

Deno.test(
  'get-attempt-review: a question names the lesson that teaches it (adr 0183)',
  async () => {
    const env = setup();
    const lesson = { id: LEARN.lesson1, title: 'Back bearings' };
    env.learning.questionLessons.set(LEARN.qNum, lesson);
    const id = await submittedExam(env);
    const res = await call(spec, env, KID1, { attempt_id: id });
    const review = attemptReviewResponse.parse(res.body.data);
    assert.equal(review.solutions_open, false, 'also before the solutions are open');
    assert.deepEqual(
      review.questions.map((q) => q.lesson),
      review.questions.map((q) => (q.question_id === LEARN.qNum ? lesson : undefined)),
    );
  },
);
