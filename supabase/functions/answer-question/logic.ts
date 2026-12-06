// answer-question: a kid answers one question of their open quiz attempt. The answer is marked,
// stored and returned with the worked solution. The first answer to a question stands: sending
// it again returns the same result, a different one is refused. The answer to the last question
// closes the attempt as submitted.
import type { z } from 'zod';
import { type AnswerInput, AppError } from '@ig-skool/shared';
import {
  markOne,
  newAnswer,
  requireKidAttempt,
  toMarkedAnswer,
  toSummary,
} from '../_shared/attempts.ts';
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
    const questions = await learning.listQuestions(assessment.id);
    const question = questions.find((q) => q.question_id === body.question_id);
    if (!question) throw new AppError('not_found', 'The question is not in this quiz.');
    const keys = await learning.getKeys([question.question_id]);

    let stored = await learning.listAnswers(attempt.id);
    let current = attempt;
    if (!stored.some((a) => a.question_id === question.question_id)) {
      if (attempt.status !== 'in_progress')
        throw new AppError('conflict', 'This attempt is closed.');
      const marked = markOne(question, keys, body.answer);
      await learning.insertAnswers([
        newAnswer(attempt.id, question.question_id, body.answer, marked, now),
      ]);
      stored = await learning.listAnswers(attempt.id);
      const done = questions.every((q) => stored.some((a) => a.question_id === q.question_id));
      current = await learning.scoreAttempt(
        attempt.id,
        done ? { status: 'submitted', at: now.toISOString() } : null,
      );
    }
    const mine = stored.find((a) => a.question_id === question.question_id)!;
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
