import assert from 'node:assert/strict';
import { practiceDrawn, practiceMarked } from '@ig-skool/shared';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { call, IDS, setup, type TestEnv } from '../_shared/testing/fakes.ts';
import { LEARN } from '../_shared/testing/fake_learning.ts';
import { answer, KID1, KID3, registerKid3, start } from '../_shared/testing/learning_calls.ts';
import { spec as help } from '../question-help/logic.ts';
import { spec } from './logic.ts';

abuseTests({
  spec,
  body: { action: 'draw' },
  goodToken: KID1,
  weakToken: 'kid2:aal2',
  wrongRoleTokens: ['parent1:aal2', 'teacher:aal2', 'editor:aal2', 'admin:aal2'],
});

/** kid1 takes the quiz with the first question wrong and the second right. */
async function quizTaken(): Promise<TestEnv> {
  const env = setup();
  const { attempt } = await start(env, LEARN.quiz1);
  await answer(env, attempt.id, LEARN.qMcq, { choice: 'a' });
  await answer(env, attempt.id, LEARN.qNum, { text: '0.4' });
  return env;
}
const draw = async (env: TestEnv, token = KID1) =>
  practiceDrawn.parse((await call(spec, env, token, { action: 'draw' })).body.data);
const practise = (env: TestEnv, question_id: string, value: unknown, token = KID1) =>
  call(spec, env, token, { action: 'answer', question_id, answer: value });

Deno.test(
  'practice-mistakes: draws the missed question only, without key or solution',
  async () => {
    const env = await quizTaken();
    const res = await call(spec, env, KID1, { action: 'draw' });
    const drawn = practiceDrawn.parse(res.body.data);
    assert.equal(drawn.total, 1);
    assert.deepEqual(
      drawn.questions.map((q) => [q.question_id, q.lesson_id]),
      [[LEARN.qMcq, LEARN.lesson1]],
    );
    assert.ok(
      !/solution|correct|answer_key/.test(JSON.stringify(res.body)),
      'no key before the answer',
    );
  },
);

Deno.test('practice-mistakes: wrong keeps it, right closes it, the grade stays', async () => {
  const env = await quizTaken();
  const before = structuredClone(env.learning.attempts);
  const wrong = practiceMarked.parse((await practise(env, LEARN.qMcq, { choice: 'a' })).body.data);
  assert.equal(wrong.result.is_correct, false);
  assert.equal(wrong.result.solution_md, '$2+2=4$');
  assert.equal((await draw(env)).total, 1);
  const right = practiceMarked.parse((await practise(env, LEARN.qMcq, { choice: 'b' })).body.data);
  assert.equal(right.result.is_correct, true);
  assert.equal((await draw(env)).total, 0);
  assert.deepEqual(env.learning.attempts, before, 'no attempt changed');
});

Deno.test(
  'practice-mistakes: right only with a hint waits here until right without one',
  async () => {
    const env = setup();
    const { attempt } = await start(env, LEARN.quiz1);
    const hint = () =>
      call(help, env, KID1, { attempt_id: attempt.id, question_id: LEARN.qNum, step: 1 });
    await hint();
    await answer(env, attempt.id, LEARN.qNum, { text: '0.4' });
    assert.deepEqual(
      (await draw(env)).questions.map((q) => q.question_id),
      [LEARN.qNum],
      'right in the quiz, but with a hint',
    );
    await hint();
    const helped = practiceMarked.parse(
      (await practise(env, LEARN.qNum, { text: '0.4' })).body.data,
    );
    assert.equal(helped.result.is_correct, true, 'the answer is marked as it is');
    assert.equal((await draw(env)).total, 1, 'with a hint again: it stays');
    await practise(env, LEARN.qNum, { text: '0.4' });
    assert.equal((await draw(env)).total, 0, 'without a hint: it is mastered');
  },
);

Deno.test('practice-mistakes: gives the key of no other question away', async () => {
  const env = await quizTaken();
  registerKid3(env);
  for (const [who, id] of [
    [KID1, LEARN.qNum], // answered right
    [KID1, LEARN.qExact], // an exam question
    [KID3, LEARN.qMcq], // another kid's mistake
  ] as const) {
    const res = await practise(env, id, { choice: 'a' }, who);
    assert.equal(res.body.error?.code, 'not_found');
    assert.ok(!JSON.stringify(res.body).includes('$'));
  }
  assert.equal(env.learning.practice.size, 0);
  assert.equal((await draw(env, KID3)).total, 0);
});

Deno.test('practice-mistakes: a lesson that is closed to the kid asks nothing', async () => {
  const env = await quizTaken();
  env.learning.canAccessLesson = () => Promise.resolve(false);
  assert.deepEqual(await draw(env), { total: 0, questions: [] });
  assert.equal((await practise(env, LEARN.qMcq, { choice: 'b' })).body.error?.code, 'not_found');
});

Deno.test(
  'practice-mistakes: a question missed in an exam is asked, marked and closed (adr 0192)',
  async () => {
    const env = setup();
    env.learning.examMistakes.set(IDS.kid1, [
      {
        question_id: LEARN.qExact,
        lesson_id: LEARN.lesson1,
        attempt_id: LEARN.exam1,
        marks: 3,
        missed_at: '2026-12-01T10:00:00.000Z',
        practised_at: null,
        in_exam: true,
        lesson_open: false,
      },
    ]);
    const drawn = await draw(env);
    assert.equal(drawn.total, 1);
    assert.equal(drawn.questions[0]!.question_id, LEARN.qExact);
    assert.equal(drawn.questions[0]!.lesson_open, false, 'its lesson is not open yet');
    const wrong = await practise(env, LEARN.qExact, { text: 'no' });
    assert.equal(practiceMarked.parse(wrong.body.data).result.is_correct, false);
    assert.equal((await draw(env)).total, 1, 'it stays');
  },
);

Deno.test(
  'practice-mistakes: a round of one chapter holds its mistakes only (adr 0195)',
  async () => {
    const env = await quizTaken();
    const drawOf = (section_id: unknown, token = KID1) =>
      call(spec, env, token, { action: 'draw', section_id });
    const own = practiceDrawn.parse((await drawOf(LEARN.section1)).body.data);
    assert.equal(own.total, 1);
    assert.deepEqual(
      own.questions.map((q) => q.question_id),
      [LEARN.qMcq],
    );
    // Another chapter, and one that does not exist: nothing, and nothing said about it.
    for (const id of [LEARN.section2, '50000000-0000-4000-8000-0000000000ff'])
      assert.deepEqual((await drawOf(id)).body.data, { total: 0, questions: [] });
    // The chapter never opens another kid's mistakes.
    registerKid3(env);
    assert.deepEqual((await drawOf(LEARN.section1, KID3)).body.data, { total: 0, questions: [] });
    for (const bad of ['all', 7, null, [LEARN.section1]])
      assert.equal((await drawOf(bad)).body.error?.code, 'bad_request');
  },
);
