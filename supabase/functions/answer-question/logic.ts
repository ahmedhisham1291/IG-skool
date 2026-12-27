// answer-question: a kid answers one question of their open quiz attempt. The answer is marked,
// stored and returned with the worked solution. The first answer to a question stands: sending
// it again returns the same result, a different one is refused. The answer to the last question
// closes the attempt as submitted and may complete the lesson (adr 0112); a repeat of it closes a
// quiz whose close was cut short (adr 0050, addendum of 21 December). An answer that arrives
// after the attempt was closed is refused, and so is one for a lesson the kid can no longer reach
// or a quiz an editor has hidden since, with start-attempt's forbidden code (adr 0050, addendum
// of 20 December).
import type { z } from 'zod';
import { type AnswerInput, AppError } from '@ig-skool/shared';
import {
  closeAnsweredQuiz,
  completeByQuiz,
  markOne,
  newAnswer,
  requireKidAttempt,
  toMarkedAnswer,
  toSummary,
} from '../_shared/attempts.ts';
import { attemptQuestions } from '../_shared/attempt_questions.ts';
import { withSendableSolutions } from '../_shared/figures.ts';
import type { FunctionSpec } from '../_shared/handler.ts';
import { input, type output } from './schema.ts';

function sameAnswer(a: AnswerInput, b: AnswerInput): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'answer-question',
  guard: { roles: ['kid'] },
  input,
  rateLimit: [
    { max: 60, windowS: 60 },
    { max: 1000, windowS: 3600 },
  ],
  async run(ctx, body) {
    const { learning, caller } = ctx;
    const now = ctx.now();
    const { attempt, assessment } = await requireKidAttempt(learning, caller.id, body.attempt_id);
    if (assessment.kind !== 'quiz')
      throw new AppError('bad_request', 'Exam answers are sent with submit-attempt.');
    // A quiz has no deadline: each answer asks again whether the quiz is still published and the
    // kid may still reach its lesson (another year, a hidden lesson, access ended), beside the
    // read of the questions. A lesson hidden only because a part is missing does not stop a quiz
    // the kid has begun (adr 0137).
    const [questions, open] = await Promise.all([
      attemptQuestions(learning, attempt),
      assessment.published && assessment.lesson_id
        ? learning.canFinishAttempt(caller.id, attempt.id)
        : Promise.resolve(false),
    ]);
    if (!open) throw new AppError('forbidden', 'No access to this lesson.');
    const question = questions.find((q) => q.question_id === body.question_id);
    if (!question) throw new AppError('not_found', 'The question is not in this quiz.');
    const keys = await withSendableSolutions(
      ctx,
      'answer-question',
      await learning.getKeys([question.question_id]),
    );

    let stored = await learning.listAnswers(attempt.id);
    let current = attempt;
    if (!stored.some((a) => a.question_id === question.question_id)) {
      if (attempt.status !== 'in_progress')
        throw new AppError('conflict', 'This attempt is closed.');
      const marked = markOne(question, keys, body.answer);
      // Stored only while the quiz is still open, under its lock (adr 0050).
      current = await learning.recordAnswers(
        attempt.id,
        [newAnswer(attempt.id, question.question_id, body.answer, marked, now)],
        null,
      );
      stored = await learning.listAnswers(attempt.id);
    }
    // After a new answer and on a repeat too: a close cut short after the last answer was stored
    // is done by the phone's repeat of that answer (adr 0050, addendum of 21 December).
    current = await closeAnsweredQuiz(learning, current, assessment, questions, stored, now);
    await completeByQuiz(learning, current, assessment, now);
    const mine = stored.find((a) => a.question_id === question.question_id);
    if (!mine) throw new AppError('conflict', 'This attempt is closed.');
    if (!sameAnswer(mine.answer, body.answer))
      throw new AppError('conflict', 'This question is already answered.');
    return {
      result: toMarkedAnswer(question, keys, mine),
      attempt: toSummary(current, assessment),
      answered_count: questions.filter((q) => stored.some((a) => a.question_id === q.question_id))
        .length,
      question_count: questions.length,
    };
  },
};
