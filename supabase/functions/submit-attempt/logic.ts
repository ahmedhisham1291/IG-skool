// submit-attempt: a kid hands in an attempt. For an exam every answer comes in this call and is
// marked here; it counts as submitted until EXAM_GRACE_S after the deadline, and later it is
// stored as expired (marked, but it counts for neither grade nor completion). A quiz is closed
// with the answers it already has. A closed attempt answers with its stored result, so a
// repeated call changes nothing. An answer to a question that is no longer in the exam is left
// out.
import type { z } from 'zod';
import { AppError } from '@ig-skool/shared';
import {
  completeIfDone,
  markOne,
  newAnswer,
  requireKidAttempt,
  toSummary,
  withinTime,
} from '../_shared/attempts.ts';
import type { FunctionSpec } from '../_shared/handler.ts';
import type {
  Assessment,
  Attempt,
  LearningStore,
  StoredAnswer,
} from '../_shared/learning_ports.ts';
import { input, type output } from './schema.ts';

/** A submitted exam may complete its lesson. Run again on a repeated call, in case it was cut short. */
async function completeLesson(
  learning: LearningStore,
  attempt: Attempt,
  assessment: Assessment,
  now: Date,
): Promise<void> {
  if (attempt.status === 'submitted' && assessment.kind === 'exam' && assessment.lesson_id)
    await completeIfDone(learning, attempt.kid_id, assessment.lesson_id, now);
}

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'submit-attempt',
  guard: { roles: ['kid'] },
  input,
  rateLimit: [
    { max: 20, windowS: 60 },
    { max: 200, windowS: 3600 },
  ],
  async run(ctx, body) {
    const { learning, caller } = ctx;
    const now = ctx.now();
    const { attempt, assessment } = await requireKidAttempt(learning, caller.id, body.attempt_id);
    const answers = body.answers ?? [];
    if (assessment.kind === 'quiz' && answers.length > 0)
      throw new AppError('bad_request', 'Quiz answers are sent with answer-question.');
    if (attempt.status !== 'in_progress') {
      await completeLesson(ctx.learning, attempt, assessment, now);
      return { attempt: toSummary(attempt, assessment) };
    }

    const questions = await learning.listQuestions(assessment.id);
    const byId = new Map(questions.map((q) => [q.question_id, q]));
    // An editor may remove a question while the exam is open: its answer is left out, so the
    // kid's other answers still count and the attempt is never lost to a refused submission.
    const kept = answers.filter((a) => byId.has(a.question_id));

    const status = withinTime(attempt, now) ? 'submitted' : 'expired';
    if (kept.length > 0) {
      const keys = await learning.getKeys(kept.map((a) => a.question_id));
      const rows: StoredAnswer[] = kept.map((a) =>
        newAnswer(
          attempt.id,
          a.question_id,
          a.answer,
          markOne(byId.get(a.question_id)!, keys, a.answer),
          now,
        ),
      );
      await learning.insertAnswers(rows);
    }
    const closed = await learning.scoreAttempt(attempt.id, { status, at: now.toISOString() });
    await completeLesson(learning, closed, assessment, now);
    return { attempt: toSummary(closed, assessment) };
  },
};
