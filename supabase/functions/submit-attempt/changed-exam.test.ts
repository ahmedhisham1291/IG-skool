// An exam that changes while a kid's attempt is open (adr 0047): the score and max_score count
// only the questions the kid could answer, and a question whose key cannot be marked is left out
// of both and logged instead of failing the whole submission.
import assert from 'node:assert/strict';
import { submitAttemptResponse } from '@ig-skool/shared';
import { setup, type TestEnv } from '../_shared/testing/fakes.ts';
import { LEARN } from '../_shared/testing/fake_learning.ts';
import { start, submit } from '../_shared/testing/learning_calls.ts';

const MCQ = { question_id: LEARN.qMcq, answer: { choice: 'b' } };
const NUM = { question_id: LEARN.qNum, answer: { text: '0.4' } };
const EXACT = { question_id: LEARN.qExact, answer: { text: '25pi' } };

function summary(res: { body: { data?: unknown } }) {
  return submitAttemptResponse.parse(res.body.data).attempt;
}

/** Starts exam1 holding only qMcq and qNum, then puts qExact (3 marks) in it. */
async function startThenAdd(env: TestEnv): Promise<string> {
  const links = env.learning.links.get(LEARN.exam1) ?? [];
  env.learning.links.set(
    LEARN.exam1,
    links.filter((l) => l.question_id !== LEARN.qExact),
  );
  const { attempt } = await start(env, LEARN.exam1);
  env.learning.links.set(LEARN.exam1, links);
  return attempt.id;
}

Deno.test(
  'submit-attempt: a question added during the attempt and not answered does not count',
  async () => {
    const env = setup();
    const id = await startThenAdd(env);
    const s = summary(await submit(env, id, [MCQ, NUM]));
    assert.equal(s.status, 'submitted');
    assert.equal(s.score, 3);
    assert.equal(s.max_score, 3);
    assert.equal(s.percent, 100);
  },
);

// Each attempt keeps the questions it was given (adr 0115): a question added later is not one of
// them, so an answer to it is left out like an answer to any question outside the attempt.
Deno.test(
  'submit-attempt: a question added during the attempt is not part of it, even when answered',
  async () => {
    const env = setup();
    const id = await startThenAdd(env);
    const s = summary(await submit(env, id, [MCQ, NUM, EXACT]));
    assert.equal(s.score, 3);
    assert.equal(s.max_score, 3);
    const stored = env.learning.answers.filter((a) => a.attempt_id === id);
    assert.deepEqual(stored.map((a) => a.question_id).sort(), [LEARN.qMcq, LEARN.qNum].sort());
  },
);

Deno.test(
  'submit-attempt: a removed question that was answered right still does not count',
  async () => {
    const env = setup();
    const { attempt } = await start(env, LEARN.exam1);
    const links = env.learning.links.get(LEARN.exam1) ?? [];
    env.learning.links.set(
      LEARN.exam1,
      links.filter((l) => l.question_id !== LEARN.qMcq),
    );
    const s = summary(
      await submit(env, attempt.id, [{ ...MCQ }, { ...NUM, answer: { text: '9' } }]),
    );
    assert.equal(s.score, 0);
    assert.equal(s.max_score, 5);
  },
);

Deno.test(
  'submit-attempt: an unmarkable question is left out of the score and logged',
  async () => {
    const env = setup();
    const { attempt } = await start(env, LEARN.exam1);
    env.learning.keys.set(LEARN.qExact, {
      question_id: LEARN.qExact,
      answer_key: { broken: true },
      solution_md: '',
    });
    const res = await submit(env, attempt.id, [MCQ, NUM, EXACT]);
    assert.equal(res.status, 200, JSON.stringify(res.body));
    const s = summary(res);
    assert.equal(s.status, 'submitted');
    assert.equal(s.score, 3);
    assert.equal(s.max_score, 3);
    const stored = env.learning.answers.filter((a) => a.attempt_id === attempt.id);
    assert.deepEqual(stored.map((a) => a.question_id).sort(), [LEARN.qMcq, LEARN.qNum].sort());
    assert.deepEqual(env.errors, [
      {
        event: 'submit-attempt.unmarkable_question',
        data: { question_id: LEARN.qExact, name: 'MarkingError', where: 'unknown' },
      },
    ]);
  },
);

Deno.test('submit-attempt: a question without a key is unmarkable too', async () => {
  const env = setup();
  const { attempt } = await start(env, LEARN.exam1);
  env.learning.keys.delete(LEARN.qNum);
  const s = summary(await submit(env, attempt.id, [MCQ, NUM, EXACT]));
  assert.equal(s.score, 4);
  assert.equal(s.max_score, 4);
  assert.equal(env.errors[0]?.event, 'submit-attempt.unmarkable_question');
  assert.equal(env.errors[0]?.data?.question_id, LEARN.qNum);
});
