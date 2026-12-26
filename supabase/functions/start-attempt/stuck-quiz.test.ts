// Review F-2 of 21 December: a quiz left open with every question answered (its close was cut
// after the last answer was stored) is closed by the next start, which then opens a new attempt
// with its own draw (adr 0050, addendum of 21 December).
import assert from 'node:assert/strict';
import { startAttemptResponse } from '@ig-skool/shared';
import { call, IDS, setup } from '../_shared/testing/fakes.ts';
import { LEARN } from '../_shared/testing/fake_learning.ts';
import { answer, KID1, RIGHT, start, stuckQuiz } from '../_shared/testing/learning_calls.ts';
import { spec } from './logic.ts';

Deno.test(
  'start-attempt: a quiz left open with every answer in is closed, then a new one opens',
  async () => {
    const env = setup();
    env.learning.videos.delete(LEARN.lesson1);
    const { id, counter } = await stuckQuiz(env);

    const data = startAttemptResponse.parse(await start(env, LEARN.quiz1));
    const stuck = env.learning.attempts.find((a) => a.id === id);
    assert.equal(stuck?.status, 'submitted', 'the stuck attempt is handed in');
    assert.equal(stuck?.score, 3);
    assert.equal(stuck?.max_score, 3);
    assert.equal(counter.closes, 1);
    const progress = env.learning.progress.get(`${IDS.kid1}:${LEARN.lesson1}`);
    assert.equal(progress?.completed_at, env.world.clock.toISOString(), 'the lesson completes');

    assert.notEqual(data.attempt.id, id, 'a new attempt is opened');
    assert.equal(data.resumed, false);
    assert.equal(data.attempt.status, 'in_progress');
    assert.deepEqual(data.answered, []);
    assert.equal(data.questions.length, 2);
    assert.equal(env.learning.attempts.length, 2);
  },
);

Deno.test('start-attempt: a quiz with an unanswered question is resumed as it is', async () => {
  const env = setup();
  const { attempt } = await start(env, LEARN.quiz1);
  const again = startAttemptResponse.parse(await start(env, LEARN.quiz1));
  assert.equal(again.attempt.id, attempt.id);
  assert.equal(again.resumed, true);
  assert.equal(env.learning.attempts[0]?.status, 'in_progress');
});

Deno.test(
  'start-attempt: resume only closes a fully answered quiz and starts nothing',
  async () => {
    const env = setup();
    env.learning.videos.delete(LEARN.lesson1);
    const { id } = await stuckQuiz(env);
    const res = await call(spec, env, KID1, { assessment_id: LEARN.quiz1, resume_only: true });
    assert.equal(res.status, 409);
    assert.equal(res.body.error?.code, 'conflict');
    assert.equal(env.learning.attempts.length, 1, 'no attempt is started');
    assert.equal(env.learning.attempts.find((a) => a.id === id)?.status, 'submitted');
    const progress = env.learning.progress.get(`${IDS.kid1}:${LEARN.lesson1}`);
    assert.ok(progress?.completed_at);
  },
);

Deno.test(
  'start-attempt: a completion cut short after a quiz closed is done on the next start',
  async () => {
    const env = setup();
    env.learning.videos.delete(LEARN.lesson1);
    const real = env.learning.recordProgress.bind(env.learning);
    let failNext = true;
    env.learning.recordProgress = (w) => {
      if (!failNext) return real(w);
      failNext = false;
      return Promise.reject(new Error('lesson_progress: connection lost'));
    };
    const started = await start(env, LEARN.quiz1);
    await answer(env, started.attempt.id, LEARN.qMcq, RIGHT[LEARN.qMcq]);
    const last = await answer(env, started.attempt.id, LEARN.qNum, RIGHT[LEARN.qNum]);
    assert.equal(last.status, 500, 'the completion failed after the quiz closed');
    assert.equal(env.learning.attempts[0]?.status, 'submitted');
    const progress = () => env.learning.progress.get(`${IDS.kid1}:${LEARN.lesson1}`);
    assert.equal(progress()?.completed_at ?? null, null);

    await start(env, LEARN.quiz1);
    assert.equal(progress()?.completed_at, env.world.clock.toISOString());
  },
);

// Review of 21 December night: a publish that replaced every drawn question of an open quiz
// leaves nothing to answer; the attempt counts for nothing and a new one opens.
for (const answered of [false, true]) {
  Deno.test(
    `start-attempt: an open quiz with no drawn question left (${answered ? 'one answer' : 'no answers'}) counts for nothing`,
    async () => {
      const env = setup();
      env.learning.videos.delete(LEARN.lesson1);
      const first = startAttemptResponse.parse(await start(env, LEARN.quiz1));
      if (answered) {
        const res = await answer(env, first.attempt.id, LEARN.qMcq, RIGHT[LEARN.qMcq]);
        assert.equal(res.status, 200, JSON.stringify(res.body));
      }
      env.learning.links.set(LEARN.quiz1, [{ question_id: LEARN.qExact, position: 1, marks: 3 }]);

      const data = startAttemptResponse.parse(await start(env, LEARN.quiz1));
      const old = env.learning.attempts.find((a) => a.id === first.attempt.id);
      assert.equal(old?.status, 'expired', 'the empty attempt is no try');
      assert.ok(!env.learning.attempts.some((a) => a.status === 'submitted'));
      const progress = env.learning.progress.get(`${IDS.kid1}:${LEARN.lesson1}`);
      assert.equal(progress?.completed_at ?? null, null, 'the lesson is not completed');

      assert.notEqual(data.attempt.id, first.attempt.id, 'a new attempt is opened');
      assert.equal(data.resumed, false);
      assert.equal(data.attempt.status, 'in_progress');
      assert.deepEqual(
        data.questions.map((q) => q.question_id),
        [LEARN.qExact],
      );
      assert.deepEqual(data.answered, []);
    },
  );
}
