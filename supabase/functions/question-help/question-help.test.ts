import assert from 'node:assert/strict';
import { questionHelpResponse } from '@ig-skool/shared';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { call, setup, type TestEnv } from '../_shared/testing/fakes.ts';
import { LEARN } from '../_shared/testing/fake_learning.ts';
import { answer, KID1, KID3, registerKid3, start } from '../_shared/testing/learning_calls.ts';
import { spec } from './logic.ts';

abuseTests({
  spec,
  body: { attempt_id: LEARN.quiz1, question_id: LEARN.qNum, step: 1 },
  goodToken: KID1,
  weakToken: 'kid2:aal2',
  wrongRoleTokens: ['parent1:aal2', 'teacher:aal2', 'editor:aal2', 'admin:aal2'],
});

const ask = (env: TestEnv, attempt_id: string, question_id: string, step = 1, token = KID1) =>
  call(spec, env, token, { attempt_id, question_id, step });

Deno.test('question-help: crosses out wrong options and sends no solution', async () => {
  const env = setup();
  const { attempt } = await start(env, LEARN.quiz1);
  const res = await ask(env, attempt.id, LEARN.qMcq);
  const help = questionHelpResponse.parse(res.body.data);
  assert.ok(!help.removed.includes('b'), 'never the right one');
  assert.equal(help.text_md, null);
  assert.ok(!/solution|answer_key|correct/.test(JSON.stringify(res.body)));
  assert.equal(env.learning.answers.length, 0, 'nothing is answered');
});

Deno.test(
  'question-help: no help in an exam, for another kid or for another question',
  async () => {
    const env = setup();
    registerKid3(env);
    const { attempt } = await start(env, LEARN.quiz1);
    assert.equal((await ask(env, attempt.id, LEARN.qMcq, 1, KID3)).body.error?.code, 'not_found');
    assert.equal((await ask(env, attempt.id, LEARN.qExact)).body.error?.code, 'not_found');
    const exam = await start(env, LEARN.exam1);
    assert.equal((await ask(env, exam.attempt.id, LEARN.qExact)).body.error?.code, 'forbidden');
  },
);

Deno.test('question-help: a lesson closed to the kid gives none', async () => {
  const env = setup();
  const { attempt } = await start(env, LEARN.quiz1);
  env.learning.canFinishAttempt = () => Promise.resolve(false);
  assert.equal((await ask(env, attempt.id, LEARN.qMcq)).body.error?.code, 'forbidden');
});

Deno.test('question-help: notes the help of the quiz and of a later try apart', async () => {
  const env = setup();
  const { attempt } = await start(env, LEARN.quiz1);
  await ask(env, attempt.id, LEARN.qNum);
  assert.deepEqual([...env.learning.help], [`${attempt.id}:${LEARN.qNum}:false`]);
  await answer(env, attempt.id, LEARN.qNum, { text: '0.4' });
  await ask(env, attempt.id, LEARN.qNum);
  assert.ok(env.learning.help.has(`${attempt.id}:${LEARN.qNum}:true`));
});

Deno.test(
  'question-help: a refused request, or a question without a hint, notes nothing',
  async () => {
    const env = setup();
    registerKid3(env);
    const { attempt } = await start(env, LEARN.quiz1);
    await ask(env, attempt.id, LEARN.qNum, 1, KID3);
    // Two options only: nothing can be crossed out.
    const res = await ask(env, attempt.id, LEARN.qMcq);
    assert.deepEqual(questionHelpResponse.parse(res.body.data).removed, []);
    assert.equal(env.learning.help.size, 0);
  },
);

Deno.test('question-help: refuses a third step', async () => {
  assert.equal((await ask(setup(), LEARN.quiz1, LEARN.qMcq, 3)).body.error?.code, 'bad_request');
});
