// get-attempt-review: every question of a closed attempt with the answer given, its marking and
// the worked solution. For the kid, their parent, a teacher of a class the kid is in, and admins.
// Anyone else, and an unknown id, get the same not_found. An open attempt is refused until it is
// closed; an exam past its deadline and grace is closed as expired first.
// The kid and the parent get an exam's keys and solutions only once the exam is finished for the
// kid (examFinished, W32); before that each question carries the answer and whether it was right.
import type { z } from 'zod';
import { AppError, attemptsLeft, examFinished, plainFeedback } from '@ig-skool/shared';
import {
  correctChoice,
  maySeeAttempt,
  settleOverdue,
  toPublicQuestion,
  toSummary,
  withImageLinks,
} from '../_shared/attempts.ts';
import type { Ctx, FunctionSpec } from '../_shared/handler.ts';
import type { Assessment, Attempt } from '../_shared/learning_ports.ts';
import { input, type output } from './schema.ts';

type Output = z.infer<typeof output>;
type Feedback = Output['questions'][number]['feedback'];

/** Teachers and admins always see keys and solutions; the kid and the parent once it is finished. */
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
  return { open: staff || examFinished(all, assessment.max_attempts), left };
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
    const attempt = await settleOverdue(learning, found, ctx.now());
    if (attempt.status === 'in_progress')
      throw new AppError('conflict', 'The attempt is still in progress.');

    const solutions = await solutionsFor(ctx, attempt, assessment);
    const questions = await learning.listQuestions(assessment.id);
    const keys = await learning.getKeys(questions.map((q) => q.question_id));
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
      };
      if (!solutions.open) return { ...marked, feedback: plainFeedback(isCorrect, feedback) };
      return {
        ...marked,
        feedback,
        correct_choice: correctChoice(q, key),
        solution_md: key.solution_md,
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
