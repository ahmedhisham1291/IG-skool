// W32: an exam that may ask a question twice gives its keys and solutions to the kid and the parent
// only once it is finished for the kid. One whose attempts share no question opens each (adr 0193). Each check reads the JSON itself: the fields must be absent, not merely empty.
import assert from 'node:assert/strict';
import { attemptReviewResponse } from '@ig-skool/shared';
import { advance, call, setup, type TestEnv } from '../_shared/testing/fakes.ts';
import { LEARN } from '../_shared/testing/fake_learning.ts';
import {
  finishQuiz,
  KID1,
  KID3,
  registerKid3,
  start,
  submit,
} from '../_shared/testing/learning_calls.ts';
import { spec } from './logic.ts';

const SECRETS =
  /solution_md|correct_choice|correct_answer|answer_key|accepted|\$2\+2=4\$|precision/;
const WRONG = [
  { question_id: LEARN.qMcq, answer: { choice: 'a' } },
  { question_id: LEARN.qNum, answer: { text: '0.4' } },
];
const FULL = [
  { question_id: LEARN.qMcq, answer: { choice: 'b' } },
  { question_id: LEARN.qNum, answer: { text: '0.4' } },
  { question_id: LEARN.qExact, answer: { text: '25pi' } },
];

async function sit(env: TestEnv, answers: unknown[] = WRONG, token = KID1): Promise<string> {
  const { attempt } = await start(env, LEARN.exam1, token);
  const res = await submit(env, attempt.id, answers, token);
  assert.equal(res.status, 200, JSON.stringify(res.body));
  return attempt.id;
}

async function review(env: TestEnv, token: string, attemptId: string) {
  const res = await call(spec, env, token, { attempt_id: attemptId });
  assert.equal(res.status, 200, `${token}: ${JSON.stringify(res.body)}`);
  return { raw: JSON.stringify(res.body), data: attemptReviewResponse.parse(res.body.data) };
}

function assertClosed(raw: string, who: string): void {
  assert.doesNotMatch(raw, SECRETS, who);
  assert.match(raw, /"solutions_open":false/, who);
}

Deno.test('exam solutions: after the first of two attempts, only the marking', async () => {
  const env = setup();
  const id = await sit(env);
  // A hint code stored by the engine must not reach the kid before the solutions open.
  const num = env.learning.answers.find((a) => a.attempt_id === id && a.question_id === LEARN.qNum);
  if (num) Object.assign(num, { is_correct: false, feedback: 'precision', marks_awarded: 0 });
  const { raw, data } = await review(env, KID1, id);
  assertClosed(raw, 'kid');
  assert.equal(data.attempts_left, 1);
  assert.equal(data.attempt.score, 2);
  assert.deepEqual(
    data.questions.map((q) => [q.answer, q.is_correct, q.feedback]),
    [
      [{ choice: 'a' }, false, 'incorrect'],
      [{ text: '0.4' }, false, 'incorrect'],
      [null, false, 'no_answer'],
    ],
  );
});

Deno.test('exam solutions: the parent sees exactly what the kid sees', async () => {
  const env = setup();
  const id = await sit(env);
  const kid = await review(env, KID1, id);
  const parent = await review(env, 'parent1:aal2', id);
  assertClosed(parent.raw, 'parent');
  assert.deepEqual(parent.data, kid.data);
});

Deno.test('exam solutions: the last attempt opens them for every attempt', async () => {
  const env = setup();
  const first = await sit(env);
  const second = await sit(env, []);
  for (const id of [first, second]) {
    for (const token of [KID1, 'parent1:aal2']) {
      const { data } = await review(env, token, id);
      assert.equal(data.solutions_open, true, token);
      assert.equal(data.attempts_left, 0);
      assert.equal(data.questions[0]?.solution_md, '$2+2=4$');
      assert.equal(data.questions[0]?.correct_choice, 'b');
    }
  }
});

Deno.test('exam solutions: full marks on the first attempt opens them', async () => {
  const env = setup();
  const id = await sit(env, FULL);
  const { data } = await review(env, KID1, id);
  assert.equal(data.attempt.score, data.attempt.max_score);
  assert.equal(data.solutions_open, true);
  assert.equal(data.attempts_left, 1);
  assert.ok(data.questions.every((q) => typeof q.solution_md === 'string'));
});

Deno.test('exam solutions: an expired attempt counts as used', async () => {
  const env = setup();
  const first = await sit(env);
  const { attempt } = await start(env, LEARN.exam1);
  advance(env, 1300_000);
  const expired = await review(env, KID1, attempt.id);
  assert.equal(expired.data.attempt.status, 'expired');
  assert.equal(expired.data.solutions_open, true);
  assert.equal((await review(env, KID1, first)).data.solutions_open, true);
});

Deno.test('exam solutions: an attempt in progress keeps them closed', async () => {
  const env = setup();
  const first = await sit(env);
  const { attempt } = await start(env, LEARN.exam1);
  const open = await call(spec, env, KID1, { attempt_id: attempt.id });
  assert.equal(open.body.error?.code, 'conflict');
  assert.doesNotMatch(JSON.stringify(open.body), SECRETS);
  const { raw, data } = await review(env, KID1, first);
  assertClosed(raw, 'second attempt still open');
  assert.equal(data.attempts_left, 0);
});

Deno.test('exam solutions: teachers and admins always see them', async () => {
  const env = setup();
  const id = await sit(env);
  for (const token of ['teacher:aal2', 'admin:aal2']) {
    const { data } = await review(env, token, id);
    assert.equal(data.solutions_open, true, token);
    assert.equal(data.questions[0]?.solution_md, '$2+2=4$', token);
  }
});

Deno.test('exam solutions: another family, a weak session and an editor get nothing', async () => {
  const env = setup();
  registerKid3(env);
  // kid3 is parent2's child, in another family, and has used both attempts.
  const other = await sit(env, WRONG, KID3);
  await sit(env, [], KID3);
  for (const token of [KID1, 'parent1:aal2', 'parent1:aal1', 'editor:aal2']) {
    const res = await call(spec, env, token, { attempt_id: other });
    assert.notEqual(res.status, 200, token);
    assert.doesNotMatch(JSON.stringify(res.body), SECRETS, token);
  }
});

Deno.test('exam solutions: raising the allowed attempts closes them again', async () => {
  const env = setup();
  const id = await sit(env);
  await sit(env, []);
  assert.equal((await review(env, KID1, id)).data.solutions_open, true);
  const exam = env.learning.assessments.get(LEARN.exam1);
  if (exam) exam.max_attempts = 3;
  const { raw, data } = await review(env, KID1, id);
  assertClosed(raw, 'after a third attempt was allowed');
  assert.equal(data.attempts_left, 1);
});

Deno.test('exam solutions: quizzes are unchanged', async () => {
  const env = setup();
  const started = await start(env, LEARN.quiz1);
  await finishQuiz(env, started);
  const { data } = await review(env, KID1, started.attempt.id);
  assert.equal(data.solutions_open, true);
  assert.equal(data.attempts_left, null);
  assert.equal(data.questions[0]?.solution_md, '$2+2=4$');
});

Deno.test(
  'exam solutions: a question shared with an unfinished exam keeps its key hidden',
  async () => {
    const env = setup();
    const examB = '50000000-0000-4000-8000-0000000000e2';
    const exam1 = env.learning.assessments.get(LEARN.exam1)!;
    env.learning.assessments.set(examB, { ...exam1, id: examB, title: 'Exam B' });
    env.learning.links.set(examB, [{ question_id: LEARN.qMcq, position: 1, marks: 1 }]);

    const id = await sit(env, FULL);
    const { raw, data } = await review(env, KID1, id);
    assert.equal(data.solutions_open, true);
    assert.doesNotMatch(raw, /\$2\+2=4\$/, 'the shared question solution stays hidden');
    const mcq = data.questions.find((q) => q.question_id === LEARN.qMcq)!;
    assert.equal(mcq.solution_md, undefined);
    assert.equal(mcq.correct_choice, undefined);
    assert.equal(mcq.feedback, 'correct');
    const others = data.questions.filter((q) => q.question_id !== LEARN.qMcq);
    assert.ok(others.every((q) => typeof q.solution_md === 'string'));

    // Once exam B is finished too, the solution opens.
    const { attempt } = await start(env, examB);
    await submit(env, attempt.id, [{ question_id: LEARN.qMcq, answer: { choice: 'b' } }]);
    const after = await review(env, KID1, id);
    assert.match(after.raw, /\$2\+2=4\$/);
  },
);

Deno.test('exam solutions: full marks after a question was removed opens them', async () => {
  const env = setup();
  const { attempt } = await start(env, LEARN.exam1);
  const links = env.learning.links.get(LEARN.exam1) ?? [];
  env.learning.links.set(
    LEARN.exam1,
    links.filter((l) => l.question_id !== LEARN.qExact),
  );
  await submit(env, attempt.id, FULL);
  const { data } = await review(env, KID1, attempt.id);
  assert.equal(data.attempt.score, 3);
  assert.equal(data.attempt.max_score, 3);
  assert.equal(data.solutions_open, true);
  assert.equal(data.attempts_left, 1);
});

/** exam1 with each of its questions in a slot of `size` alternatives. */
async function pooled(env: TestEnv, size: number): Promise<void> {
  const base = await env.learning.listQuestions(LEARN.exam1);
  const links = base.flatMap((q, slot) =>
    Array.from({ length: size }, (_, n) => {
      const id = n === 0 ? q.question_id : `51000000-0000-4000-8000-0000000000${slot}${n}`;
      env.learning.extraQuestions.set(id, { ...q, question_id: id });
      env.learning.keys.set(id, { ...env.learning.keys.get(q.question_id)!, question_id: id });
      return { question_id: id, position: slot * size + n, marks: q.marks, slot: slot + 1 };
    }),
  );
  env.learning.links.set(LEARN.exam1, links);
}

Deno.test('exam solutions: each attempt opens its own when no question comes twice', async () => {
  const env = setup();
  pooled(env, 2);
  const seen = new Set<string>();
  for (const left of [1, 0]) {
    const id = await sit(env, []);
    for (const token of [KID1, 'parent1:aal2']) {
      const { data } = await review(env, token, id);
      assert.equal(data.solutions_open, true, token);
      assert.equal(data.attempts_left, left);
      assert.ok(data.questions.every((q) => q.correct_choice ?? q.correct_answer));
    }
    const { data } = await review(env, KID1, id);
    for (const q of data.questions) {
      assert.ok(!seen.has(q.question_id), 'solved before it was asked');
      seen.add(q.question_id);
    }
  }
  assert.equal(seen.size, 6);
});

Deno.test('exam solutions: one attempt more than a slot can serve keeps them closed', async () => {
  const env = setup();
  pooled(env, 2);
  env.learning.assessments.get(LEARN.exam1)!.max_attempts = 3;
  const id = await sit(env, []);
  assertClosed((await review(env, KID1, id)).raw, 'two questions for three attempts');
});
