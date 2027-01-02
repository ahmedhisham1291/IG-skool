// get-attempt-review: every question of a closed attempt with the answer given, its marking and
// the worked solution. For the kid, their parent, a teacher of a class the kid is in, and admins.
// Anyone else, and an unknown id, get the same not_found. An open attempt is refused until it is
// closed; an exam past its deadline and grace is closed first (adr 0204). A kid and a parent get
// not_found too while the lesson or chapter of the attempt is not open to them (adr 0137).
// The kid and the parent get the keys and solutions of an exam attempt as soon as it is handed in,
// where no attempt of the exam can ask its questions again (adr 0193): every chapter and training
// exam. Any other exam keeps them until it is finished for the kid (examFinished, W32); before that
// each question carries the answer and whether it was right.
// A question with a lesson that teaches it names that lesson (adr 0183), solutions open or not.
// A question that also sits in another published exam the kid has not finished keeps its key and
// solution hidden too (W35).
import type { z } from 'zod';
import {
  AppError,
  attemptsLeft,
  correctAnswerText,
  examFinished,
  plainFeedback,
} from '@ig-skool/shared';
import {
  correctChoice,
  mayReadClosed,
  maySeeAttempt,
  toPublicQuestion,
  toSummary,
  withImageLinks,
} from '../_shared/attempts.ts';
import { asksOnce, attemptQuestions } from '../_shared/attempt_questions.ts';
import { settleOverdue } from '../_shared/exam_close.ts';
import { solutionOf, withSendableFigures, withSendableSolutions } from '../_shared/figures.ts';
import type { Ctx, FunctionSpec } from '../_shared/handler.ts';
import type { Assessment, Attempt } from '../_shared/learning_ports.ts';
import { input, type output } from './schema.ts';

type Output = z.infer<typeof output>;
type Feedback = Output['questions'][number]['feedback'];

/** Teachers and admins always see keys and solutions; the kid and the parent by the rule above. */
async function solutionsFor(
  ctx: Ctx,
  attempt: Attempt,
  assessment: Assessment,
): Promise<{ open: boolean; left: number | null }> {
  if (assessment.kind === 'quiz' || assessment.max_attempts === null)
    return { open: true, left: null };
  const all = await ctx.learning.listAttempts(assessment.id, attempt.kid_id);
  const left = attemptsLeft(all.length, assessment.max_attempts);
  const staff = ctx.caller.role === 'teacher' || ctx.caller.role === 'admin';
  const open =
    staff ||
    examFinished(all, assessment.max_attempts) ||
    asksOnce(await ctx.learning.listQuestions(assessment.id), assessment.max_attempts);
  return { open, left };
}

/**
 * Questions whose keys stay hidden from the kid and the parent although this attempt's are open:
 * those that also sit in another published exam the kid has not finished, whose answers the
 * review would otherwise give away.
 */
async function sharedUnfinished(
  ctx: Ctx,
  attempt: Attempt,
  assessment: Assessment,
  questionIds: string[],
): Promise<Set<string>> {
  const staff = ctx.caller.role === 'teacher' || ctx.caller.role === 'admin';
  if (staff || assessment.kind !== 'exam') return new Set();
  const sharing = await ctx.learning.listSharingExams(questionIds, assessment.id);
  const finished = new Map<string, boolean>();
  for (const { exam } of sharing) {
    if (finished.has(exam.id)) continue;
    const tries = await ctx.learning.listAttempts(exam.id, attempt.kid_id);
    finished.set(exam.id, exam.max_attempts !== null && examFinished(tries, exam.max_attempts));
  }
  return new Set(sharing.filter((s) => !finished.get(s.exam.id)).map((s) => s.question_id));
}

export const spec: FunctionSpec<typeof input, Output> = {
  name: 'get-attempt-review',
  guard: { roles: ['kid', 'parent', 'teacher', 'admin'] },
  input,
  rateLimit: [
    { max: 60, windowS: 60 },
    { max: 1000, windowS: 3600 },
  ],
  async run(ctx, body) {
    const { learning } = ctx;
    const found = await learning.getAttempt(body.attempt_id);
    if (!found || !(await maySeeAttempt(ctx, found))) throw new AppError('not_found');
    const assessment = await learning.getAssessment(found.assessment_id);
    if (!assessment) throw new AppError('not_found');
    const attempt = await settleOverdue(ctx, 'get-attempt-review', found, ctx.now());
    if (attempt.status === 'in_progress')
      throw new AppError('conflict', 'The attempt is still in progress.');
    if (!(await mayReadClosed(ctx, assessment))) throw new AppError('not_found');

    const solutions = await solutionsFor(ctx, attempt, assessment);
    // The questions this attempt was given (adr 0115), not the whole pool.
    const questions = await withSendableFigures(
      ctx,
      'get-attempt-review',
      await attemptQuestions(learning, attempt),
    );
    const ids = questions.map((q) => q.question_id);
    const keys = await withSendableSolutions(
      ctx,
      'get-attempt-review',
      await learning.getKeys(ids),
    );
    const hidden = solutions.open
      ? await sharedUnfinished(ctx, attempt, assessment, ids)
      : new Set();
    const lessons =
      assessment.kind === 'exam'
        ? await learning.getQuestionLessons(ids)
        : new Map<string, never>();
    const answers = new Map(
      (await learning.listAnswers(attempt.id)).map((a) => [a.question_id, a]),
    );
    const reviewed: Output['questions'] = questions.map((q) => {
      const key = keys.get(q.question_id);
      if (!key) throw new Error(`question ${q.question_id} has no answer key`);
      const a = answers.get(q.question_id);
      const isCorrect = a?.is_correct ?? false;
      const feedback = (a?.feedback ?? 'no_answer') as Feedback;
      const marked = {
        ...toPublicQuestion(q),
        answer: a?.answer ?? null,
        is_correct: isCorrect,
        marks_awarded: a?.marks_awarded ?? 0,
        ...(lessons.has(q.question_id) ? { lesson: lessons.get(q.question_id) } : {}),
      };
      if (!solutions.open || hidden.has(q.question_id))
        return { ...marked, feedback: plainFeedback(isCorrect, feedback) };
      const correct = correctAnswerText(q.type, key.answer_key);
      return {
        ...marked,
        feedback,
        correct_choice: correctChoice(q, key),
        ...(correct === null ? {} : { correct_answer: correct }),
        ...solutionOf(key),
      };
    });
    return {
      attempt: toSummary(attempt, assessment),
      kid_id: attempt.kid_id,
      solutions_open: solutions.open,
      attempts_left: solutions.left,
      questions: await withImageLinks(learning, reviewed, ctx.now()),
    };
  },
};
