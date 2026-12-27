// Review F-2 of 21 December: the last answer of a quiz is stored, then the quiz is closed in a
// second write. When that second write is cut, the phone sends the same answer again; the repeat
// must close the quiz and complete the lesson, or the quiz stays open for good (adr 0050,
// addendum of 21 December).
import assert from 'node:assert/strict';
import { answerQuestionResponse } from '@ig-skool/shared';
import { IDS, setup, type TestEnv } from '../_shared/testing/fakes.ts';
import { LEARN } from '../_shared/testing/fake_learning.ts';
import {
  answer,
  failNextClose,
  RIGHT,
  start,
  stuckQuiz,
} from '../_shared/testing/learning_calls.ts';

const progressOf = (env: TestEnv) => env.learning.progress.get(`${IDS.kid1}:${LEARN.lesson1}`);

Deno.test(
  'answer-question: a repeat of the last answer closes a quiz whose close failed',
  async () => {
    const env = setup();
    // A lesson without a ready video completes by its quiz alone (adr 0112).
    env.learning.videos.delete(LEARN.lesson1);
    const { id } = await stuckQuiz(env);
    assert.equal(progressOf(env)?.completed_at ?? null, null);

    const again = await answer(env, id, LEARN.qNum, RIGHT[LEARN.qNum]);
    assert.equal(again.status, 200, JSON.stringify(again.body));
    const data = answerQuestionResponse.parse(again.body.data);
    assert.equal(data.result.is_correct, true);
    assert.equal(data.result.marks_awarded, 2);
    assert.equal(data.attempt.status, 'submitted', 'the repeat closes the quiz');
    assert.equal(data.attempt.score, 3);
    assert.equal(data.attempt.max_score, 3);
    assert.equal(data.answered_count, 2);
    const stored = env.learning.attempts.find((a) => a.id === id);
    assert.equal(stored?.status, 'submitted');
    assert.equal(stored?.score, 3);
    assert.equal(progressOf(env)?.completed_at, env.world.clock.toISOString());
  },
);

Deno.test(
  'answer-question: another answer to the last question closes the quiz too, and the first stands',
  async () => {
    const env = setup();
    env.learning.videos.delete(LEARN.lesson1);
    const { id, counter } = await stuckQuiz(env);
    const before = structuredClone(env.learning.answers);

    const changed = await answer(env, id, LEARN.qNum, { text: '7' });
    assert.equal(changed.status, 200, JSON.stringify(changed.body));
    const data = answerQuestionResponse.parse(changed.body.data);
    assert.deepEqual(data.result.answer, RIGHT[LEARN.qNum]);
    assert.equal(data.result.is_correct, true);
    assert.equal(data.result.marks_awarded, 2);
    assert.equal(data.attempt.status, 'submitted');
    assert.equal(data.attempt.score, 3);
    assert.equal(data.answered_count, 2);
    assert.equal(counter.closes, 1);
    assert.deepEqual(env.learning.answers, before, 'nothing new is stored or marked');
    assert.equal(progressOf(env)?.completed_at, env.world.clock.toISOString());
  },
);

Deno.test('answer-question: a repeat while questions are unanswered closes nothing', async () => {
  const env = setup();
  env.learning.videos.delete(LEARN.lesson1);
  const { attempt } = await start(env, LEARN.quiz1);
  const counter = failNextClose(env);
  await answer(env, attempt.id, LEARN.qMcq, RIGHT[LEARN.qMcq]);
  const again = await answer(env, attempt.id, LEARN.qMcq, RIGHT[LEARN.qMcq]);
  assert.equal(again.status, 200, JSON.stringify(again.body));
  const data = answerQuestionResponse.parse(again.body.data);
  assert.equal(data.attempt.status, 'in_progress');
  assert.equal(data.answered_count, 1);
  assert.equal(counter.closes, 0);
  assert.equal(env.learning.attempts[0]?.status, 'in_progress');
  assert.equal(progressOf(env)?.completed_at ?? null, null, 'the lesson is not completed');
});

Deno.test('answer-question: the repeat sent twice at once closes once, one score', async () => {
  const env = setup();
  env.learning.videos.delete(LEARN.lesson1);
  const { id, counter } = await stuckQuiz(env);
  const [a, b] = await Promise.all([
    answer(env, id, LEARN.qNum, RIGHT[LEARN.qNum]),
    answer(env, id, LEARN.qNum, RIGHT[LEARN.qNum]),
  ]);
  assert.equal(a.status, 200, JSON.stringify(a.body));
  assert.equal(b.status, 200, JSON.stringify(b.body));
  for (const res of [a, b]) {
    const data = answerQuestionResponse.parse(res.body.data);
    assert.equal(data.attempt.status, 'submitted');
    assert.equal(data.attempt.score, 3);
  }
  const closedAt = env.learning.attempts.find((x) => x.id === id)?.submitted_at;
  env.world.clock = new Date(env.world.clock.getTime() + 60_000);
  const later = await answer(env, id, LEARN.qNum, RIGHT[LEARN.qNum]);
  assert.equal(answerQuestionResponse.parse(later.body.data).attempt.score, 3);
  assert.equal(counter.closes, 1, 'one close changed the attempt');
  assert.equal(env.learning.attempts.find((x) => x.id === id)?.submitted_at, closedAt);
  assert.equal(env.learning.answers.length, 2);
  assert.ok(progressOf(env)?.completed_at);
});

Deno.test(
  'answer-question: a drawn question an editor removed is not waited for on a repeat',
  async () => {
    const env = setup();
    env.learning.videos.delete(LEARN.lesson1);
    const { attempt } = await start(env, LEARN.quiz1);
    await answer(env, attempt.id, LEARN.qMcq, RIGHT[LEARN.qMcq]);
    // The only unanswered question leaves the quiz: the quiz is now fully answered.
    env.learning.links.set(
      LEARN.quiz1,
      (env.learning.links.get(LEARN.quiz1) ?? []).filter((l) => l.question_id !== LEARN.qNum),
    );
    const again = await answer(env, attempt.id, LEARN.qMcq, RIGHT[LEARN.qMcq]);
    assert.equal(again.status, 200, JSON.stringify(again.body));
    const data = answerQuestionResponse.parse(again.body.data);
    assert.equal(data.attempt.status, 'submitted');
    assert.equal(data.attempt.score, 1);
    assert.equal(data.attempt.max_score, 1);
    assert.equal(data.question_count, 1);
    assert.equal(progressOf(env)?.completed_at, env.world.clock.toISOString());
  },
);
