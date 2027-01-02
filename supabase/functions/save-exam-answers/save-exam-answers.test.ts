import assert from 'node:assert/strict';
import {
  EXAM_GRACE_S,
  saveExamAnswersResponse,
  startAttemptResponse,
  submitAttemptResponse,
} from '@ig-skool/shared';
import { spec as review } from '../get-attempt-review/logic.ts';
import { spec as startSpec } from '../start-attempt/logic.ts';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { advance, call, setup, type TestEnv } from '../_shared/testing/fakes.ts';
import { LEARN } from '../_shared/testing/fake_learning.ts';
import {
  keep,
  KID1,
  KID3,
  registerKid3,
  start,
  submit,
} from '../_shared/testing/learning_calls.ts';
import { spec } from './logic.ts';

const MCQ = { question_id: LEARN.qMcq, answer: { choice: 'b' } };
const NUM = { question_id: LEARN.qNum, answer: { text: '0.4' } };
const EXACT = { question_id: LEARN.qExact, answer: { text: '25 × π' } };
/** The exam's 20 minutes and the grace. */
const IN_TIME = 1200_000 + EXAM_GRACE_S * 1000;

abuseTests({
  spec,
  body: { attempt_id: '60000000-0000-4000-8000-000000000001', answers: [MCQ] },
  goodToken: KID1,
  weakToken: 'kid2:aal2',
  wrongRoleTokens: ['parent1:aal2', 'teacher:aal2', 'editor:aal2', 'admin:aal2'],
});

const saved = (res: { body: { data?: unknown } }) =>
  saveExamAnswersResponse.parse(res.body.data).saved;
const summary = (res: { body: { data?: unknown } }) =>
  submitAttemptResponse.parse(res.body.data).attempt;
const only = (env: TestEnv) => env.learning.attempts[0]!;

Deno.test(
  'save-exam-answers: keeps the last answers, marks nothing and tells nothing',
  async () => {
    const env = setup();
    const { attempt } = await start(env, LEARN.exam1);
    assert.equal(saved(await keep(env, attempt.id, [MCQ])), true);
    const res = await keep(env, attempt.id, [MCQ, NUM]);
    assert.deepEqual(res.body.data, { saved: true });
    assert.deepEqual(env.learning.drafts.get(attempt.id), [MCQ, NUM]);
    assert.equal(env.learning.answers.length, 0);
    assert.equal(only(env).status, 'in_progress');
  },
);

Deno.test('save-exam-answers: a hand-in in time counts, whatever was saved', async () => {
  const env = setup();
  const { attempt } = await start(env, LEARN.exam1);
  await keep(env, attempt.id, [MCQ, NUM, EXACT]);
  const s = summary(await submit(env, attempt.id, [MCQ]));
  assert.equal(s.status, 'submitted');
  assert.equal(s.score, 1);
  assert.equal(env.learning.drafts.size, 0);
  assert.equal(saved(await keep(env, attempt.id, [NUM])), false, 'a closed exam keeps nothing');
});

Deno.test('save-exam-answers: back too late, the answers saved in time are handed in', async () => {
  const env = setup();
  const { attempt } = await start(env, LEARN.exam1);
  await keep(env, attempt.id, [MCQ, NUM]);
  advance(env, IN_TIME + 1);
  assert.equal(saved(await keep(env, attempt.id, [MCQ, NUM, EXACT])), false, 'too late to save');
  const s = summary(await submit(env, attempt.id, [MCQ, NUM, EXACT]));
  assert.equal(s.status, 'submitted');
  assert.equal(s.score, 3, 'the answer given after the time does not count');
  assert.equal(s.submitted_at, only(env).deadline_at);
});

Deno.test('save-exam-answers: opening the exam again hands them in too', async () => {
  const env = setup();
  const { attempt } = await start(env, LEARN.exam1);
  await keep(env, attempt.id, [MCQ]);
  advance(env, IN_TIME + 1);
  const resumed = await call(startSpec, env, KID1, {
    assessment_id: LEARN.exam1,
    resume_only: true,
  });
  assert.equal(resumed.body.error?.code, 'conflict');
  assert.equal(only(env).status, 'submitted');
  assert.equal(only(env).score, 1);
  const next = startAttemptResponse.parse(await start(env, LEARN.exam1));
  assert.equal(next.attempt_number, 2);
});

Deno.test('save-exam-answers: and so does a look at its review', async () => {
  const env = setup();
  const { attempt } = await start(env, LEARN.exam1);
  await keep(env, attempt.id, [MCQ]);
  advance(env, IN_TIME + 1);
  assert.equal((await call(review, env, KID1, { attempt_id: attempt.id })).status, 200);
  assert.equal(only(env).status, 'submitted');
});

Deno.test('save-exam-answers: with no answer saved a late exam expires as before', async () => {
  for (const draft of [null, []]) {
    const env = setup();
    const { attempt } = await start(env, LEARN.exam1);
    if (draft) await keep(env, attempt.id, draft);
    advance(env, IN_TIME + 1);
    assert.equal(summary(await submit(env, attempt.id, [MCQ])).status, 'expired');
  }
});

Deno.test('save-exam-answers: an answer to a question not in the exam is left out', async () => {
  const env = setup();
  const { attempt } = await start(env, LEARN.exam1);
  const foreign = { ...MCQ, question_id: '50000000-0000-4000-8000-0000000000ff' };
  await keep(env, attempt.id, [foreign, NUM]);
  advance(env, IN_TIME + 1);
  const s = summary(await submit(env, attempt.id, []));
  assert.equal(s.status, 'submitted');
  assert.equal(s.score, 2);
});

Deno.test('save-exam-answers: refuses a quiz, another kid and a question given twice', async () => {
  const env = setup();
  registerKid3(env);
  const quiz = await start(env, LEARN.quiz1);
  assert.equal((await keep(env, quiz.attempt.id, [MCQ])).body.error?.code, 'bad_request');
  const exam = await start(env, LEARN.exam1);
  assert.equal((await keep(env, exam.attempt.id, [MCQ], KID3)).body.error?.code, 'not_found');
  assert.equal((await keep(env, exam.attempt.id, [MCQ, MCQ])).body.error?.code, 'bad_request');
});
