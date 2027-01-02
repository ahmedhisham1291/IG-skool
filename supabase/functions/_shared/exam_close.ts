// Closing an exam with marked answers: handed in by the kid, or by itself from the answers the phone
// saved while the kid worked (docs/adr/0204).
import { type AnswerInput, MarkingError, submittedAnswers } from '@ig-skool/shared';
import { attemptQuestions } from './attempt_questions.ts';
import { markOne, newAnswer, withinTime } from './attempts.ts';
import type { Ctx } from './handler.ts';
import type { AssessmentQuestion, Attempt, StoredAnswer } from './learning_ports.ts';
import { safeFailure } from './log_safe.ts';

export type GivenAnswer = { question_id: string; answer: AnswerInput };

/** Marks the answers; a question whose key the engine refuses is returned in `unmarkable`. */
async function markAll(
  ctx: Ctx,
  where: string,
  attemptId: string,
  byId: Map<string, AssessmentQuestion>,
  answers: GivenAnswer[],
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
      ctx.log.error(`${where}.unmarkable_question`, {
        question_id: a.question_id,
        ...safeFailure(error),
      });
    }
  }
  return { rows, unmarkable };
}

/**
 * Marks and stores the answers and closes the attempt, in one call under its lock: if another call
 * closed it since it was read, these answers are not stored and the closed result comes back
 * unchanged (adr 0050). Only the questions drawn for the attempt count (adr 0115): an editor may
 * remove one while the exam is open, and its answer is left out, so the others still count.
 */
export async function closeWith(
  ctx: Ctx,
  where: string,
  attempt: Attempt,
  questions: readonly AssessmentQuestion[],
  answers: readonly GivenAnswer[],
  close: { status: 'submitted' | 'expired'; at: Date },
): Promise<Attempt> {
  const byId = new Map(questions.map((q) => [q.question_id, q]));
  const kept = answers.filter((a) => byId.has(a.question_id));
  const { rows, unmarkable } = await markAll(ctx, where, attempt.id, byId, kept, close.at);
  return await ctx.learning.recordAnswers(
    attempt.id,
    rows,
    { status: close.status, at: close.at.toISOString() },
    unmarkable,
  );
}

/**
 * Hands in an overdue exam from the answers saved in time, as of its deadline; null when none were
 * saved, or none was given.
 */
export async function closeFromDraft(
  ctx: Ctx,
  where: string,
  attempt: Attempt,
): Promise<Attempt | null> {
  if (!attempt.deadline_at) return null;
  const draft = submittedAnswers.safeParse(await ctx.learning.getExamDraft(attempt.id));
  if (!draft.success || draft.data.length === 0) return null;
  const questions = await attemptQuestions(ctx.learning, attempt);
  return await closeWith(ctx, where, attempt, questions, draft.data, {
    status: 'submitted',
    at: new Date(attempt.deadline_at),
  });
}

/**
 * Closes an open exam past its deadline and grace: handed in with the answers saved in time, or as
 * expired when there are none.
 */
export async function settleOverdue(
  ctx: Ctx,
  where: string,
  attempt: Attempt,
  now: Date,
): Promise<Attempt> {
  if (attempt.status !== 'in_progress' || withinTime(attempt, now)) return attempt;
  return (
    (await closeFromDraft(ctx, where, attempt)) ??
    (await ctx.learning.scoreAttempt(attempt.id, { status: 'expired', at: null }))
  );
}
