import assert from 'node:assert/strict';
import { answerQuestionResponse, MAX_ANSWER_LENGTH } from '@ig-skool/shared';
import { markOne } from '../_shared/attempts.ts';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { IDS, setup } from '../_shared/testing/fakes.ts';
import { LEARN } from '../_shared/testing/fake_learning.ts';
import {
  answer,
  KID1,
  KID3,
  registerKid3,
  start,
  submit,
} from '../_shared/testing/learning_calls.ts';
import { spec } from './logic.ts';

abuseTests({
  spec,
  body: {
    attempt_id: '60000000-0000-4000-8000-000000000001',
    question_id: LEARN.qMcq,
    answer: { choice: 'b' },
  },
  goodToken: KID1,
  weakToken: 'kid2:aal2',
  wrongRoleTokens: ['parent1:aal2', 'teacher:aal2', 'editor:aal2', 'admin:aal2'],
});

Deno.test('answer-question: marks, stores and returns the worked solution', async () => {
  const env = setup();
  const { attempt } = await start(env, LEARN.quiz1);
  const wrong = answerQuestionResponse.parse(
    (await answer(env, attempt.id, LEARN.qMcq, { choice: 'a' })).body.data,
  );
  assert.equal(wrong.result.is_correct, false);
  assert.equal(wrong.result.feedback, 'incorrect');
  assert.equal(wrong.result.marks_awarded, 0);
  assert.equal(wrong.result.correct_choice, 'b');
  assert.equal(wrong.result.solution_md, '$2+2=4$');
  assert.equal(wrong.attempt.status, 'in_progress');
  assert.equal(wrong.answered_count, 1);
  assert.equal(wrong.question_count, 2);

  const right = answerQuestionResponse.parse(
    (await answer(env, attempt.id, LEARN.qNum, { text: '.4' })).body.data,
  );
  assert.equal(right.result.is_correct, true);
  assert.equal(right.result.marks_awarded, 2);
  assert.equal(right.result.correct_choice, null);
  assert.equal(right.attempt.status, 'submitted', 'the last answer closes the quiz');
  assert.equal(right.attempt.score, 2);
  assert.equal(right.attempt.percent, 66.67);
  assert.equal(env.learning.answers.length, 2);
  assert.equal(env.learning.answers[0]?.feedback, 'incorrect');
});

Deno.test(
  'answer-question: a calculation equal to the key is right, the question typed back is not',
  () => {
    const asked = (stem_md: string, text: string) =>
      markOne(
        {
          question_id: LEARN.qNum,
          position: 1,
          slot: null,
          marks: 2,
          type: 'numeric',
          stem_md,
          options: null,
          calculator: false,
          image_path: null,
          figure: null,
        },
        new Map([
          [LEARN.qNum, { question_id: LEARN.qNum, answer_key: { value: 314 }, solution_md: '' }],
        ]),
        { text },
      );
    const area = 'A circle has radius $10$ cm. Use $\\pi = 3.14$ to find its area.';
    assert.deepEqual(asked(area, '10x10x3.14'), {
      is_correct: true,
      feedback: 'correct',
      marks_awarded: 2,
    });
    const sum = 'Work out $10 \\times 10 \\times 3.14$.';
    assert.equal(asked(sum, '10x10x3.14').is_correct, false);
    assert.equal(asked(sum, '10x10x3.14').feedback, 'wrong_form');
    assert.equal(asked(sum, '314').is_correct, true);
  },
);

Deno.test(
  'answer-question: a repeated answer, the same or another, returns the first result',
  async () => {
    const env = setup();
    const { attempt } = await start(env, LEARN.quiz1);
    const first = await answer(env, attempt.id, LEARN.qMcq, { choice: 'a' });
    const again = await answer(env, attempt.id, LEARN.qMcq, { choice: ' a ' });
    assert.deepEqual(again.body, first.body);
    const before = structuredClone(env.learning.answers);
    // The reply to the first answer was lost and the kid chose again, the right one this time
    // (adr 0050, addendum of 27 December): the first answer stands, with its own marking.
    const changed = await answer(env, attempt.id, LEARN.qMcq, { choice: 'b' });
    assert.equal(changed.status, 200, JSON.stringify(changed.body));
    assert.deepEqual(changed.body, first.body);
    const data = answerQuestionResponse.parse(changed.body.data);
    assert.deepEqual(data.result.answer, { choice: 'a' });
    assert.equal(data.result.is_correct, false);
    assert.equal(data.result.marks_awarded, 0);
    assert.equal(data.answered_count, 1);
    assert.deepEqual(env.learning.answers, before, 'nothing new is stored or marked');
    assert.equal(env.learning.attempts[0]?.score, 0);
  },
);

Deno.test('answer-question: the last answer sent twice at once closes the quiz once', async () => {
  const env = setup();
  const { attempt } = await start(env, LEARN.quiz1);
  await answer(env, attempt.id, LEARN.qMcq, { choice: 'b' });
  const [a, b] = await Promise.all([
    answer(env, attempt.id, LEARN.qNum, { text: '0.4' }),
    answer(env, attempt.id, LEARN.qNum, { text: '0.4' }),
  ]);
  assert.equal(a.status, 200);
  assert.equal(b.status, 200);
  assert.equal(env.learning.answers.length, 2);
  assert.equal(env.learning.attempts[0]?.score, 3);
});

Deno.test('answer-question: a long answer is marked too_long; a huge one is refused', async () => {
  const env = setup();
  const { attempt } = await start(env, LEARN.quiz1);
  const long = await answer(env, attempt.id, LEARN.qNum, {
    text: '4'.repeat(MAX_ANSWER_LENGTH + 1),
  });
  assert.equal((long.body.data as { result: { feedback: string } }).result.feedback, 'too_long');
  const huge = await answer(env, attempt.id, LEARN.qMcq, { text: 'x'.repeat(1001) });
  assert.equal(huge.body.error?.code, 'bad_request');
  const shape = await answer(env, attempt.id, LEARN.qMcq, { choice: 'b', text: 'b' });
  assert.equal(shape.body.error?.code, 'bad_request');
});

Deno.test('answer-question: a wrong answer shape for the type is marked invalid', async () => {
  const env = setup();
  const { attempt } = await start(env, LEARN.quiz1);
  const res = await answer(env, attempt.id, LEARN.qMcq, { text: 'b' });
  assert.equal((res.body.data as { result: { feedback: string } }).result.feedback, 'invalid');
});

Deno.test('answer-question: refuses exams, closed attempts and other questions', async () => {
  const env = setup();
  const exam = await start(env, LEARN.exam1);
  const onExam = await answer(env, exam.attempt.id, LEARN.qMcq, { choice: 'b' });
  assert.equal(onExam.body.error?.code, 'bad_request');

  const quiz = await start(env, LEARN.quiz1);
  const other = await answer(env, quiz.attempt.id, LEARN.qExact, { text: '25pi' });
  assert.equal(other.body.error?.code, 'not_found');
  // Closed by its last answer; the overdue settle or a removed question close a quiz too.
  await answer(env, quiz.attempt.id, LEARN.qNum, { text: '0.4' });
  const stored = env.learning.attempts.find((a) => a.id === quiz.attempt.id)!;
  stored.status = 'submitted';
  const closed = await answer(env, quiz.attempt.id, LEARN.qMcq, { choice: 'b' });
  assert.equal(closed.body.error?.code, 'conflict');
  assert.equal(env.learning.answers.length, 1);
});

Deno.test("answer-question: another kid's attempt and unknown ids answer not_found", async () => {
  const env = setup();
  registerKid3(env);
  const { attempt } = await start(env, LEARN.quiz1, KID3);
  for (const id of [attempt.id, crypto.randomUUID()]) {
    const res = await answer(env, id, LEARN.qMcq, { choice: 'b' });
    assert.equal(res.status, 404);
    assert.equal(res.body.error?.code, 'not_found');
  }
  assert.equal(env.learning.answers.length, 0);
});

Deno.test('answer-question: a broken quiz key fails the answer and is logged safely', async () => {
  const env = setup();
  const { attempt } = await start(env, LEARN.quiz1);
  env.learning.keys.set(LEARN.qMcq, {
    question_id: LEARN.qMcq,
    answer_key: { broken: true },
    solution_md: '',
  });
  const res = await answer(env, attempt.id, LEARN.qMcq, { choice: 'b' });
  assert.equal(res.status, 500);
  assert.equal(res.body.error?.code, 'internal');
  assert.deepEqual(env.errors, [
    {
      event: 'answer-question.failed',
      data: { name: 'MarkingError', where: 'unknown', role: 'kid' },
    },
  ]);
});

Deno.test(
  'answer-question: an answer that arrives as the quiz closes is refused, not stored',
  async () => {
    const env = setup();
    const { attempt } = await start(env, LEARN.quiz1);
    await answer(env, attempt.id, LEARN.qNum, { text: '0.4' });
    // The answer is read against the open quiz; an editor removes it from the quiz and the quiz
    // is handed in before the answer is stored.
    env.learning.beforeStore = () => {
      env.learning.links.set(
        LEARN.quiz1,
        (env.learning.links.get(LEARN.quiz1) ?? []).filter((l) => l.question_id !== LEARN.qMcq),
      );
      return submit(env, attempt.id);
    };
    const res = await answer(env, attempt.id, LEARN.qMcq, { choice: 'b' });
    assert.equal(res.status, 409);
    assert.equal(env.learning.answers.length, 1, 'no answer is stored after the quiz was closed');
    assert.equal(env.learning.attempts[0]?.status, 'submitted');
  },
);

Deno.test(
  'answer-question: an open quiz of a lesson the kid can no longer reach is refused',
  async () => {
    const env = setup();
    const { attempt } = await start(env, LEARN.quiz1);
    // Moved to another year, the lesson hidden, or the family's access ended.
    env.learning.accessible.delete(LEARN.lesson1);
    const res = await answer(env, attempt.id, LEARN.qMcq, { choice: 'b' });
    assert.equal(res.status, 403);
    assert.deepEqual(res.body.error, { code: 'forbidden', message: 'No access to this lesson.' });
    assert.equal(res.body.data, undefined, 'nothing is revealed');
    assert.equal(env.learning.answers.length, 0, 'nothing is stored');
    assert.equal(env.learning.attempts[0]?.status, 'in_progress');

    env.learning.accessible.add(LEARN.lesson1);
    const back = await answer(env, attempt.id, LEARN.qMcq, { choice: 'b' });
    assert.equal(back.status, 200);
    assert.equal(env.learning.answers.length, 1);
  },
);

Deno.test('answer-question: an answer given before access ended is not sent again', async () => {
  const env = setup();
  const { attempt } = await start(env, LEARN.quiz1);
  await answer(env, attempt.id, LEARN.qMcq, { choice: 'b' });
  env.learning.accessible.delete(LEARN.lesson1);
  const again = await answer(env, attempt.id, LEARN.qMcq, { choice: 'b' });
  assert.equal(again.body.error?.code, 'forbidden');
  assert.equal(again.body.data, undefined);
});

Deno.test('answer-question: a quiz hidden while it is open takes no more answers', async () => {
  const env = setup();
  const { attempt } = await start(env, LEARN.quiz1);
  await answer(env, attempt.id, LEARN.qMcq, { choice: 'b' });
  // An editor hides the quiz alone; the lesson stays live.
  env.learning.assessments.get(LEARN.quiz1)!.published = false;
  for (const [question, value] of [
    [LEARN.qNum, { text: '0.4' }],
    [LEARN.qMcq, { choice: 'b' }],
  ] as const) {
    const res = await answer(env, attempt.id, question, value);
    assert.equal(res.status, 403);
    assert.equal(res.body.error?.code, 'forbidden', 'the code the quiz shows as no longer open');
    assert.equal(res.body.data, undefined, 'no worked solution is revealed');
  }
  assert.equal(env.learning.answers.length, 1, 'nothing more is stored');
  assert.equal(env.learning.attempts[0]?.status, 'in_progress');
});

Deno.test('answer-question: the last answer completes a watched lesson (adr 0112)', async () => {
  const env = setup();
  env.learning.progress.set(`${IDS.kid1}:${LEARN.lesson1}`, {
    kid_id: IDS.kid1,
    lesson_id: LEARN.lesson1,
    watched_s: 552,
    watched_pct: 92,
    last_position_s: 0,
    completed_at: null,
    updated_at: env.world.clock.toISOString(),
  });
  const started = await start(env, LEARN.quiz1);
  await answer(env, started.attempt.id, LEARN.qMcq, { choice: 'a' });
  const progress = () => env.learning.progress.get(`${IDS.kid1}:${LEARN.lesson1}`);
  assert.equal(progress()?.completed_at, null, 'not before the quiz is closed');
  await answer(env, started.attempt.id, LEARN.qNum, { text: '0.4' });
  assert.equal(progress()?.completed_at, env.world.clock.toISOString());
});
