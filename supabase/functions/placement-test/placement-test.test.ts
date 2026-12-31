import assert from 'node:assert/strict';
import { placementDrawn, practiceMarked } from '@ig-skool/shared';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { call, setup, type TestEnv } from '../_shared/testing/fakes.ts';
import { LEARN } from '../_shared/testing/fake_learning.ts';
import { KID1, KID3, registerKid3 } from '../_shared/testing/learning_calls.ts';
import { spec } from './logic.ts';

abuseTests({
  spec,
  body: { action: 'draw' },
  goodToken: KID1,
  weakToken: 'kid2:aal2',
  wrongRoleTokens: ['parent1:aal2', 'teacher:aal2', 'editor:aal2', 'admin:aal2'],
});

async function begun(): Promise<TestEnv> {
  const env = setup();
  env.learning.nextPlacement = [LEARN.qMcq, LEARN.qNum].map((question_id) => ({
    question_id,
    lesson_id: LEARN.lesson1,
    marks: 1,
    is_correct: null,
  }));
  await call(spec, env, KID1, { action: 'begin', book: 'Learner 8' });
  return env;
}
const answer = (env: TestEnv, question_id: string, value: unknown, token = KID1) =>
  call(spec, env, token, { action: 'answer', question_id, answer: value });

Deno.test('placement-test: begins with every question, without key or solution', async () => {
  const env = await begun();
  const res = await call(spec, env, KID1, { action: 'draw' });
  const drawn = placementDrawn.parse(res.body.data);
  assert.deepEqual([drawn.total, drawn.answered, drawn.questions.length], [2, 0, 2]);
  assert.ok(!/solution|correct|answer_key/.test(JSON.stringify(res.body)));
});

Deno.test('placement-test: marks once, goes on where it stopped, and begins again', async () => {
  const env = await begun();
  const { result } = practiceMarked.parse(
    (await answer(env, LEARN.qMcq, { choice: 'b' })).body.data,
  );
  assert.equal(result.is_correct, true);
  assert.equal((await answer(env, LEARN.qMcq, { choice: 'b' })).body.error?.code, 'not_found');
  const on = placementDrawn.parse((await call(spec, env, KID1, { action: 'draw' })).body.data);
  assert.deepEqual([on.answered, on.questions.map((q) => q.question_id)], [1, [LEARN.qNum]]);
  const again = await call(spec, env, KID1, { action: 'begin', book: 'Learner 8' });
  assert.equal(placementDrawn.parse(again.body.data).answered, 0);
  assert.equal(env.learning.attempts.length, 0, 'no attempt');
});

Deno.test('placement-test: gives no other key away', async () => {
  const env = await begun();
  registerKid3(env);
  for (const [who, id] of [
    [KID1, LEARN.qExact],
    [KID3, LEARN.qMcq],
  ] as const) {
    const res = await answer(env, id, { choice: 'a' }, who);
    assert.equal(res.body.error?.code, 'not_found');
    assert.ok(!JSON.stringify(res.body).includes('$'));
  }
});

Deno.test('placement-test: refuses an empty or endless book', async () => {
  for (const book of ['', ' ', 'x'.repeat(200)])
    assert.equal(
      (await call(spec, setup(), KID1, { action: 'begin', book })).body.error?.code,
      'bad_request',
    );
});
