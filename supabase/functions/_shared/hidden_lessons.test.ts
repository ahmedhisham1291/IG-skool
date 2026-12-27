// A lesson that misses a part (video, notes, quiz or lab) is hidden from kids and parents
// (docs/adr/0137). Which lesson that is, SQL decides (353_complete_lessons_only.test.sql); here: every
// function that opens content refuses it, and an attempt the kid had open is finished with its grade.
import assert from 'node:assert/strict';
import { spec as imageUrl } from '../image-url/logic.ts';
import { makeSpec as playbackToken } from '../playback-token/logic.ts';
import { spec as review } from '../get-attempt-review/logic.ts';
import { spec as saveProgress } from '../save-progress/logic.ts';
import { spec as startAttempt } from '../start-attempt/logic.ts';
import { call, IDS, setup } from './testing/fakes.ts';
import { LEARN } from './testing/fake_learning.ts';
import { setupVideo } from './testing/fake_video.ts';
import {
  answer,
  KID1,
  KID3,
  registerKid3,
  RIGHT,
  start,
  submit,
} from './testing/learning_calls.ts';

const PARENT = 'parent1:aal2';

Deno.test('a hidden lesson: no video, no progress, no pictures, no new attempt', async () => {
  const env = setup();
  env.learning.hideIncomplete(LEARN.lesson1);
  const lesson = { lesson_id: LEARN.lesson1 };
  const play = playbackToken(() => setupVideo().deps);
  const refused = {
    video: () => call(play, env, KID1, lesson),
    progress: () => call(saveProgress, env, KID1, { ...lesson, ranges: [[0, 10]], position_s: 10 }),
    'pictures (kid)': () => call(imageUrl, env, KID1, { kind: 'lesson', ...lesson }),
    'pictures (parent)': () => call(imageUrl, env, PARENT, { kind: 'lesson', ...lesson }),
    quiz: () => call(startAttempt, env, KID1, { assessment_id: LEARN.quiz1 }),
    exam: () => call(startAttempt, env, KID1, { assessment_id: LEARN.exam1 }),
    'exam (resume)': () =>
      call(startAttempt, env, KID1, { assessment_id: LEARN.exam1, resume_only: true }),
  };
  for (const [name, request] of Object.entries(refused)) {
    const res = await request();
    assert.ok([403, 404].includes(res.status), `${name}: ${res.status}`);
    assert.equal(res.body.data, undefined, name);
  }
  assert.equal(env.learning.attempts.length, 0);
  assert.equal(env.learning.progress.size, 0);
});

Deno.test('a hidden chapter: its exam cannot be started', async () => {
  const env = setup();
  env.learning.hideIncomplete(LEARN.section1);
  const res = await call(startAttempt, env, KID1, { assessment_id: LEARN.unitTest });
  assert.equal(res.body.error?.code, 'forbidden');
  assert.equal(env.learning.attempts.length, 0);
});

Deno.test('a quiz open when its lesson is hidden is resumed, finished and graded', async () => {
  const env = setup();
  const { attempt } = await start(env, LEARN.quiz1);
  await answer(env, attempt.id, LEARN.qMcq, RIGHT[LEARN.qMcq]);
  env.learning.hideIncomplete(LEARN.lesson1);

  const resumed = await start(env, LEARN.quiz1);
  assert.equal(resumed.attempt.id, attempt.id, 'the same attempt comes back');
  const last = await answer(env, attempt.id, LEARN.qNum, RIGHT[LEARN.qNum]);
  assert.equal(last.status, 200, JSON.stringify(last.body));
  assert.deepEqual(
    [env.learning.attempts[0]?.status, env.learning.attempts[0]?.score],
    ['submitted', 3],
  );

  const next = await call(startAttempt, env, KID1, { assessment_id: LEARN.quiz1 });
  assert.equal(next.body.error?.code, 'forbidden', 'and no new one starts');
});

Deno.test(
  'a quiz handed in after its lesson lost the video does not complete it unwatched',
  async () => {
    const env = setup();
    const { attempt } = await start(env, LEARN.quiz1);
    env.learning.videos.delete(LEARN.lesson1);
    env.learning.hideIncomplete(LEARN.lesson1);
    for (const q of [LEARN.qMcq, LEARN.qNum]) await answer(env, attempt.id, q, RIGHT[q]);
    assert.equal(env.learning.attempts[0]?.status, 'submitted', 'the quiz is handed in and graded');
    const progress = () => env.learning.progress.get(`${IDS.kid1}:${LEARN.lesson1}`);
    assert.ok(!progress()?.completed_at, 'the lesson is not completed');

    // Once the lesson is whole again, the kid completes it by watching: the quiz is not asked twice.
    env.learning.videos.set(LEARN.lesson1, { duration_s: 10, status: 'ready' });
    env.learning.incomplete.delete(LEARN.lesson1);
    env.learning.accessible.add(LEARN.lesson1);
    const watched = { lesson_id: LEARN.lesson1, ranges: [[0, 10]], position_s: 10 };
    assert.equal((await call(saveProgress, env, KID1, watched)).status, 200);
    assert.ok(progress()?.completed_at, 'then it is');
  },
);

Deno.test('an exam open when its lesson is hidden is handed in with every mark', async () => {
  const env = setup();
  const { attempt } = await start(env, LEARN.exam1);
  env.learning.hideIncomplete(LEARN.lesson1);
  const pictures = { kind: 'attempt', attempt_id: attempt.id };
  assert.equal((await call(imageUrl, env, KID1, pictures)).status, 200, 'its pictures still load');
  const answers = [LEARN.qMcq, LEARN.qNum, LEARN.qExact].map((id) => ({
    question_id: id,
    answer: RIGHT[id],
  }));
  const res = await submit(env, attempt.id, answers);
  assert.equal(res.status, 200, JSON.stringify(res.body));
  assert.deepEqual(
    [env.learning.attempts[0]?.status, env.learning.attempts[0]?.score],
    ['submitted', 6],
  );

  // Its review is hidden with the lesson, for the family only, and comes back with it.
  for (const token of [KID1, PARENT]) {
    const hidden = await call(review, env, token, { attempt_id: attempt.id });
    assert.equal(hidden.body.error?.code, 'not_found', token);
    assert.equal((await call(imageUrl, env, token, pictures)).status, 404, token);
  }
  assert.equal((await call(review, env, 'admin:aal2', { attempt_id: attempt.id })).status, 200);
  env.learning.accessible.add(LEARN.lesson1);
  for (const token of [KID1, PARENT])
    assert.equal((await call(review, env, token, { attempt_id: attempt.id })).status, 200, token);
});

Deno.test('an open attempt opens a hidden lesson for nobody else', async () => {
  const env = setup();
  registerKid3(env);
  const { attempt } = await start(env, LEARN.quiz1);
  env.learning.hideIncomplete(LEARN.lesson1);
  const theirs = await answer(env, attempt.id, LEARN.qMcq, RIGHT[LEARN.qMcq], KID3);
  assert.equal(theirs.body.error?.code, 'not_found');
  const own = await call(startAttempt, env, KID3, { assessment_id: LEARN.quiz1 });
  assert.equal(own.body.error?.code, 'forbidden');
  const weak = await call(startAttempt, env, 'kid1:aal1', { assessment_id: LEARN.quiz1 });
  assert.equal(weak.body.data, undefined, 'nor for a session that is not the registered one');
  assert.equal(env.learning.attempts.filter((a) => a.kid_id !== IDS.kid1).length, 0);
});
