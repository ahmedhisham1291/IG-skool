// submit-attempt: a kid hands in an attempt. For an exam every answer comes in this call and is
// marked here; it counts as submitted until EXAM_GRACE_S after the deadline, and later it is
// stored as expired (marked, but it counts for neither grade nor completion). A quiz is closed
// with the answers it already has. A closed attempt answers with its stored result, so a
// repeated call changes nothing. An answer to a question that is no longer in the exam is left
// out, and so is one whose key cannot be marked: score_attempt() counts neither in the score or
// in max_score (adr 0047), and the unmarkable question is logged for staff to repair.
import type { z } from 'zod';
import {
  type AnswerInput,
  AppError,
  MarkingError,
  SUBMIT_ATTEMPT_MAX_BODY_BYTES,
} from '@ig-skool/shared';
import {
  completeIfDone,
  markOne,
  newAnswer,
  requireKidAttempt,
  toSummary,
  withinTime,
} from '../_shared/attempts.ts';
import { attemptQuestions } from '../_shared/attempt_questions.ts';
import type { Ctx, FunctionSpec } from '../_shared/handler.ts';
import { safeFailure } from '../_shared/log_safe.ts';
import type {
  Assessment,
  AssessmentQuestion,
  Attempt,
  LearningStore,
  StoredAnswer,
} from '../_shared/learning_ports.ts';
import { input, type output } from './schema.ts';

/** A submitted quiz may complete its lesson (adr 0112). Run again on a repeated call, in case it was cut short. */
async function completeLesson(
  learning: LearningStore,
  attempt: Attempt,
  assessment: Assessment,
  now: Date,
): Promise<void> {
  if (attempt.status === 'submitted' && assessment.kind === 'quiz' && assessment.lesson_id)
    await completeIfDone(learning, attempt.kid_id, assessment.lesson_id, now);
}

/** Marks the answers; a question whose key the engine refuses is returned in `unmarkable`. */
async function markAll(
  ctx: Ctx,
  attemptId: string,
  byId: Map<string, AssessmentQuestion>,
  answers: { question_id: string; answer: AnswerInput }[],
  now: Date,
): Promise<{ rows: StoredAnswer[]; unmarkable: string[] }> {
  if (answers.length === 0) return { rows: [], unmarkable: [] };
  const keys = await ctx.learning.getKeys(answers.map((a) => a.question_id));
  const rows: StoredAnswer[] = [];
  const unmarkable: string[] = [];
  for (const a of answers) {
    try {
      const marked = markOne(byId.get(a.question_id)!, keys, a.answer);
      rows.push(newAnswer(attemptId, a.question_id, a.answer, marked, now));
    } catch (error) {
      if (!(error instanceof MarkingError)) throw error;
      unmarkable.push(a.question_id);
      ctx.log.error('submit-attempt.unmarkable_question', {
        question_id: a.question_id,
        ...safeFailure(error),
      });
    }
  }
  return { rows, unmarkable };
}

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'submit-attempt',
  guard: { roles: ['kid'] },
  input,
  rateLimit: [
    { max: 20, windowS: 60 },
    { max: 200, windowS: 3600 },
  ],
  // Every body the schema accepts fits: 100 answers of 1,000 characters (adr 0054).
  maxBodyBytes: SUBMIT_ATTEMPT_MAX_BODY_BYTES,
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

    // Only the questions drawn for this attempt count (adr 0115); any other answer is left out.
    const questions = await attemptQuestions(learning, attempt);
    const byId = new Map(questions.map((q) => [q.question_id, q]));
    // An editor may remove a question while the exam is open: its answer is left out, so the
    // kid's other answers still count and the attempt is never lost to a refused submission.
    const kept = answers.filter((a) => byId.has(a.question_id));

    const status = withinTime(attempt, now) ? 'submitted' : 'expired';
    const { rows, unmarkable } = await markAll(ctx, attempt.id, byId, kept, now);
    // One call under the attempt's lock: if another submission closed it since it was read,
    // these answers are not stored and the closed result comes back unchanged (adr 0050).
    const closed = await learning.recordAnswers(
      attempt.id,
      rows,
      { status, at: now.toISOString() },
      unmarkable,
    );
    await completeLesson(learning, closed, assessment, now);
    return { attempt: toSummary(closed, assessment) };
  },
};
