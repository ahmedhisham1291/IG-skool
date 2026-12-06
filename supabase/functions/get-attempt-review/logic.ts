// get-attempt-review: every question of a closed attempt with the answer given, its marking and
// the worked solution. For the kid, their parent, a teacher of a class the kid is in, and admins.
// Anyone else, and an unknown id, get the same not_found. An open attempt is refused until it is
// closed; an exam past its deadline and grace is closed as expired first.
import type { z } from 'zod';
import { AppError } from '@ig-skool/shared';
import { correctChoice, settleOverdue, toPublicQuestion, toSummary } from '../_shared/attempts.ts';
import type { Ctx, FunctionSpec } from '../_shared/handler.ts';
import type { Attempt } from '../_shared/learning_ports.ts';
import { input, type output } from './schema.ts';

type Output = z.infer<typeof output>;

async function maySee(ctx: Ctx, attempt: Attempt): Promise<boolean> {
  const { caller } = ctx;
  switch (caller.role) {
    case 'kid':
      return attempt.kid_id === caller.id;
    case 'parent': {
      const kid = await ctx.store.getProfile(attempt.kid_id);
      return kid?.role === 'kid' && kid.parent_id === caller.id;
    }
    case 'teacher':
      return await ctx.learning.teachesKid(caller.id, attempt.kid_id);
    case 'admin':
      return true;
    default:
      return false;
  }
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
    if (!found || !(await maySee(ctx, found))) throw new AppError('not_found');
    const assessment = await learning.getAssessment(found.assessment_id);
    if (!assessment) throw new AppError('not_found');
    const attempt = await settleOverdue(learning, found, ctx.now());
    if (attempt.status === 'in_progress')
      throw new AppError('conflict', 'The attempt is still in progress.');

    const questions = await learning.listQuestions(assessment.id);
    const keys = await learning.getKeys(questions.map((q) => q.question_id));
    const answers = new Map(
      (await learning.listAnswers(attempt.id)).map((a) => [a.question_id, a]),
    );
    const reviewed: Output['questions'] = questions.map((q) => {
      const key = keys.get(q.question_id);
      if (!key) throw new Error(`question ${q.question_id} has no answer key`);
      const a = answers.get(q.question_id);
      return {
        ...toPublicQuestion(q),
        answer: a?.answer ?? null,
        is_correct: a?.is_correct ?? false,
        feedback: (a?.feedback ?? 'no_answer') as Output['questions'][number]['feedback'],
        marks_awarded: a?.marks_awarded ?? 0,
        correct_choice: correctChoice(q, key),
        solution_md: key.solution_md,
      };
    });
    return { attempt: toSummary(attempt, assessment), kid_id: attempt.kid_id, questions: reviewed };
  },
};
