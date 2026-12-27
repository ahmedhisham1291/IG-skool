import assert from 'node:assert/strict';
import { EXAM_GRACE_S, startAttemptResponse } from '@ig-skool/shared';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { advance, call, setup, T0 } from '../_shared/testing/fakes.ts';
import { LEARN } from '../_shared/testing/fake_learning.ts';
import {
  answer,
  finishQuiz,
  KID1,
  KID3,
  registerKid3,
  start,
  submit,
} from '../_shared/testing/learning_calls.ts';
import { spec } from './logic.ts';

abuseTests({
  spec,
  body: { assessment_id: LEARN.quiz1 },
  goodToken: KID1,
  weakToken: 'kid2:aal2',
  wrongRoleTokens: ['parent1:aal2', 'teacher:aal2', 'editor:aal2', 'admin:aal2'],
});

Deno.test('start-attempt: starts a quiz with the questions and no keys', async () => {
  const env = setup();
  const data = await start(env, LEARN.quiz1);
  const parsed = startAttemptResponse.parse(data);
  assert.equal(parsed.resumed, false);
  assert.equal(parsed.attempt.status, 'in_progress');
  assert.equal(parsed.attempt.deadline_at, null);
  assert.equal(parsed.attempt.max_score, 3);
  assert.equal(parsed.max_attempts, null);
  assert.equal(parsed.attempt_number, 1);
  assert.deepEqual(
    parsed.questions.map((q) => q.question_id),
    [LEARN.qMcq, LEARN.qNum],
  );
  assert.deepEqual(parsed.questions[0]?.options, [
    { id: 'a', text_md: '$3$' },
    { id: 'b', text_md: '$4$' },
  ]);
  const text = JSON.stringify(data);
  for (const secret of ['correct', 'solution', 'answer_key', '0.4'])
    assert.ok(!text.includes(secret), secret);
});

Deno.test('start-attempt: an exam gets a server deadline from its time limit', async () => {
  const env = setup();
  const data = startAttemptResponse.parse(await start(env, LEARN.exam1));
  assert.equal(data.attempt.started_at, T0.toISOString());
  assert.equal(data.attempt.deadline_at, new Date(T0.getTime() + 1200_000).toISOString());
  assert.equal(data.server_now, T0.toISOString());
  assert.equal(data.max_attempts, 2);
  assert.equal(data.attempt.max_score, 6);
  assert.deepEqual(data.answered, []);
});

Deno.test('start-attempt: a repeated call resumes the open attempt and its deadline', async () => {
  const env = setup();
  const first = await start(env, LEARN.exam1);
  advance(env, 60_000);
  const again = startAttemptResponse.parse(await start(env, LEARN.exam1));
  assert.equal(again.attempt.id, first.attempt.id);
  assert.equal(again.resumed, true);
  assert.equal(again.attempt.deadline_at, new Date(T0.getTime() + 1200_000).toISOString());
  assert.equal(env.learning.attempts.length, 1);
});

Deno.test('start-attempt: calls at the same moment open one attempt', async () => {
  const env = setup();
  const results = await Promise.all([
    call(spec, env, KID1, { assessment_id: LEARN.exam1 }),
    call(spec, env, KID1, { assessment_id: LEARN.exam1 }),
  ]);
  const ids = results.map((r) => (r.body.data as { attempt: { id: string } }).attempt.id);
  assert.equal(ids[0], ids[1]);
  assert.equal(env.learning.attempts.length, 1);
});

Deno.test('start-attempt: a resumed quiz returns the answers already given', async () => {
  const env = setup();
  const { attempt } = await start(env, LEARN.quiz1);
  await answer(env, attempt.id, LEARN.qMcq, { choice: 'a' });
  const again = startAttemptResponse.parse(await start(env, LEARN.quiz1));
  assert.equal(again.answered.length, 1);
  assert.equal(again.answered[0]?.feedback, 'incorrect');
  assert.equal(again.answered[0]?.correct_choice, 'b');
});

Deno.test('start-attempt: an exam allows max_attempts attempts', async () => {
  const env = setup();
  const one = await start(env, LEARN.exam1);
  await submit(env, one.attempt.id, []);
  const two = startAttemptResponse.parse(await start(env, LEARN.exam1));
  assert.notEqual(two.attempt.id, one.attempt.id);
  assert.equal(two.attempt_number, 2);
  await submit(env, two.attempt.id, []);
  const three = await call(spec, env, KID1, { assessment_id: LEARN.exam1 });
  assert.equal(three.status, 409);
  assert.equal(three.body.error?.code, 'conflict');
  assert.equal(env.learning.attempts.length, 2);
});

Deno.test('start-attempt: a start timed against a start and a hand-in opens no third', async () => {
  const env = setup();
  const { learning } = env;
  const first = await start(env, LEARN.exam1);
  await submit(env, first.attempt.id, []);
  // Another call starts and hands in the last attempt after this one has read the list.
  const read = learning.listAttempts.bind(learning);
  learning.listAttempts = async (assessmentId, kidId) => {
    const seen = await read(assessmentId, kidId);
    learning.attempts.push({ ...learning.attempts[0]!, id: crypto.randomUUID() });
    return seen;
  };
  const res = await call(spec, env, KID1, { assessment_id: LEARN.exam1 });
  assert.equal(res.status, 409, JSON.stringify(res.body));
  assert.equal(res.body.error?.code, 'conflict');
  assert.equal(learning.attempts.length, 2);
});

Deno.test('start-attempt: a new attempt is counted from the list it reads (P-18)', async () => {
  const env = setup();
  let counts = 0;
  const count = env.learning.countAttempts.bind(env.learning);
  env.learning.countAttempts = (assessmentId, kidId) => {
    counts++;
    return count(assessmentId, kidId);
  };
  const first = await start(env, LEARN.exam1);
  await submit(env, first.attempt.id, []);
  const second = await start(env, LEARN.exam1);
  assert.deepEqual([first.attempt_number, second.attempt_number, counts], [1, 2, 0]);
  assert.equal((await start(env, LEARN.exam1)).attempt_number, 2, 'a resumed one is counted');
});

Deno.test('start-attempt: an exam left past its deadline expires and uses an attempt', async () => {
  const env = setup();
  const one = await start(env, LEARN.exam1);
  advance(env, 1200_000 + EXAM_GRACE_S * 1000);
  const resumed = startAttemptResponse.parse(await start(env, LEARN.exam1));
  assert.equal(resumed.attempt.id, one.attempt.id, 'still inside the grace period');
  advance(env, 1_000);
  const two = startAttemptResponse.parse(await start(env, LEARN.exam1));
  assert.notEqual(two.attempt.id, one.attempt.id);
  const old = env.learning.attempts.find((a) => a.id === one.attempt.id);
  assert.equal(old?.status, 'expired');
  assert.equal(old?.score, 0);
  assert.equal(old?.submitted_at, null);
  advance(env, 1300_000);
  const three = await call(spec, env, KID1, { assessment_id: LEARN.exam1 });
  assert.equal(three.body.error?.code, 'conflict');
});

Deno.test('start-attempt: quizzes have unlimited attempts', async () => {
  const env = setup();
  for (let i = 0; i < 4; i++) {
    await finishQuiz(env, await start(env, LEARN.quiz1));
  }
  assert.equal(env.learning.attempts.length, 4);
});

Deno.test('start-attempt: refuses hidden, unknown and inaccessible assessments', async () => {
  const env = setup();
  for (const id of [LEARN.hiddenExam, LEARN.sectionQuiz, crypto.randomUUID()]) {
    const res = await call(spec, env, KID1, { assessment_id: id });
    assert.equal(res.body.error?.code, 'not_found', id);
  }
  const draft = await call(spec, env, KID1, { assessment_id: LEARN.draftQuiz });
  assert.equal(draft.status, 403);
  assert.equal(draft.body.error?.code, 'forbidden');
  env.learning.links.delete(LEARN.quiz1);
  const empty = await call(spec, env, KID1, { assessment_id: LEARN.quiz1 });
  assert.equal(empty.body.error?.code, 'not_found');
  assert.equal(env.learning.attempts.length, 0);
});

Deno.test('start-attempt: each kid has their own attempts', async () => {
  const env = setup();
  registerKid3(env);
  const mine = await start(env, LEARN.exam1);
  const theirs = await start(env, LEARN.exam1, KID3);
  assert.notEqual(mine.attempt.id, theirs.attempt.id);
});

Deno.test('start-attempt: refuses a bad assessment id', async () => {
  const env = setup();
  const res = await call(spec, env, KID1, { assessment_id: 'quiz1' });
  assert.equal(res.body.error?.code, 'bad_request');
});

Deno.test('start-attempt: pictures come as signed links of 10 minutes', async () => {
  const env = setup();
  const data = startAttemptResponse.parse(await start(env, LEARN.quiz1));
  const [mcq, num] = data.questions;
  assert.deepEqual([mcq?.image_url, mcq?.image_expires_at], [null, null]);
  assert.ok(num?.image_url?.includes(LEARN.imgNum));
  assert.equal(new Date(num?.image_expires_at ?? 0).getTime() - env.world.clock.getTime(), 600_000);
  assert.deepEqual(env.learning.signed[0]?.bucket, 'question-images');
});

// resume_only (docs/adr/0054): the phone sends it whenever the kid did not press Start, so a
// resume that comes too late never opens a new attempt on its own.
const resumeOnly = (env: ReturnType<typeof setup>) =>
  call(spec, env, KID1, { assessment_id: LEARN.exam1, resume_only: true });

Deno.test(
  'start-attempt: resume_only on an overdue exam settles it and opens nothing',
  async () => {
    const env = setup();
    const one = await start(env, LEARN.exam1);
    advance(env, 1200_000 + EXAM_GRACE_S * 1000 + 1_000);
    const res = await resumeOnly(env);
    assert.equal(res.status, 409);
    assert.equal(res.body.error?.code, 'conflict');
    assert.equal(env.learning.attempts.length, 1);
    assert.equal(env.learning.attempts[0]?.id, one.attempt.id);
    assert.equal(env.learning.attempts[0]?.status, 'expired');
  },
);

Deno.test('start-attempt: resume_only without an open attempt opens nothing', async () => {
  const env = setup();
  const res = await resumeOnly(env);
  assert.equal(res.status, 409);
  assert.equal(res.body.error?.code, 'conflict');
  assert.equal(env.learning.attempts.length, 0);
});

Deno.test('start-attempt: resume_only resumes an attempt still in time', async () => {
  const env = setup();
  const one = await start(env, LEARN.exam1);
  advance(env, 1200_000 + EXAM_GRACE_S * 1000);
  const res = await resumeOnly(env);
  assert.equal(res.status, 200, JSON.stringify(res.body));
  const data = startAttemptResponse.parse(res.body.data);
  assert.equal(data.attempt.id, one.attempt.id);
  assert.equal(data.resumed, true);
  assert.equal(env.learning.attempts.length, 1);
});

Deno.test(
  'start-attempt: resume_only false or left out starts a new attempt as before',
  async () => {
    const env = setup();
    const one = await start(env, LEARN.exam1);
    advance(env, 1200_000 + EXAM_GRACE_S * 1000 + 1_000);
    const res = await call(spec, env, KID1, { assessment_id: LEARN.exam1, resume_only: false });
    assert.equal(res.status, 200, JSON.stringify(res.body));
    const two = startAttemptResponse.parse(res.body.data);
    assert.notEqual(two.attempt.id, one.attempt.id);
    assert.equal(two.resumed, false);
    await submit(env, two.attempt.id, []);
    // Left out: the old behaviour is covered by the tests above.
    assert.equal(env.learning.attempts.length, 2);
  },
);
