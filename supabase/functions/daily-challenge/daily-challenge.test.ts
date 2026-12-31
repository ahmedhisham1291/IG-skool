import assert from 'node:assert/strict';
import { challengeDrawn, practiceMarked } from '@ig-skool/shared';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { call, setup, type TestEnv } from '../_shared/testing/fakes.ts';
import { LEARN } from '../_shared/testing/fake_learning.ts';
import {
  answer as answerQuiz,
  KID1,
  KID3,
  registerKid3,
  start,
} from '../_shared/testing/learning_calls.ts';
import { IDS } from '../_shared/testing/fakes.ts';
import { spec } from './logic.ts';

abuseTests({
  spec,
  body: { action: 'draw' },
  goodToken: KID1,
  weakToken: 'kid2:aal2',
  wrongRoleTokens: ['parent1:aal2', 'teacher:aal2', 'editor:aal2', 'admin:aal2'],
});

/** kid1 has two questions in today's challenge. */
async function challenged(): Promise<TestEnv> {
  const env = setup();
  const { attempt } = await start(env, LEARN.quiz1);
  await answerQuiz(env, attempt.id, LEARN.qMcq, { choice: 'b' });
  const base = { lesson_id: LEARN.lesson1, attempt_id: attempt.id, marks: 1, day: '2026-12-31' };
  env.learning.daily.set(IDS.kid1, [
    { ...base, question_id: LEARN.qMcq, is_correct: null },
    { ...base, question_id: LEARN.qNum, is_correct: null },
  ]);
  return env;
}
const draw = async (env: TestEnv) =>
  challengeDrawn.parse((await call(spec, env, KID1, { action: 'draw' })).body.data);
const answer = (env: TestEnv, question_id: string, value: unknown, token = KID1) =>
  call(spec, env, token, { action: 'answer', question_id, answer: value });

Deno.test('daily-challenge: sends the questions without key or solution', async () => {
  const env = await challenged();
  const res = await call(spec, env, KID1, { action: 'draw' });
  const drawn = challengeDrawn.parse(res.body.data);
  assert.deepEqual(
    [drawn.total, drawn.answered, drawn.questions.map((q) => q.question_id)],
    [2, 0, [LEARN.qMcq, LEARN.qNum]],
  );
  assert.ok(!/solution|correct|answer_key/.test(JSON.stringify(res.body)));
});

Deno.test('daily-challenge: marks each question once and goes on where it stopped', async () => {
  const env = await challenged();
  const grades = structuredClone(env.learning.attempts);
  const right = practiceMarked.parse((await answer(env, LEARN.qMcq, { choice: 'b' })).body.data);
  assert.equal(right.result.is_correct, true);
  assert.equal((await answer(env, LEARN.qMcq, { choice: 'a' })).body.error?.code, 'not_found');
  const drawn = await draw(env);
  assert.deepEqual(
    [drawn.total, drawn.answered, drawn.right, drawn.questions.map((q) => q.question_id)],
    [2, 1, 1, [LEARN.qNum]],
  );
  assert.deepEqual(env.learning.attempts, grades, 'no attempt changed');
  assert.equal(env.learning.practice.size, 0);
});

Deno.test('daily-challenge: gives no other key away', async () => {
  const env = await challenged();
  registerKid3(env);
  for (const [who, id] of [
    [KID1, LEARN.qExact], // an exam question
    [KID3, LEARN.qMcq], // the challenge of another kid
  ] as const) {
    const res = await answer(env, id, { choice: 'a' }, who);
    assert.equal(res.body.error?.code, 'not_found');
    assert.ok(!JSON.stringify(res.body).includes('$'));
  }
});

Deno.test('daily-challenge: with nothing to ask there is none', async () => {
  assert.deepEqual(await draw(setup()), { total: 0, answered: 0, right: 0, questions: [] });
});
