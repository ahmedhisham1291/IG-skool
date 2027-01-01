// question-help: help on a quiz question before it is answered (docs/adr/0173). Step 1 is how to begin, or
// two wrong options crossed out; step 2 is the method up to the answer. The answer itself is never
// sent: what may be told is decided by questionHelp() in packages/shared, next to the marking engine.
// Only for a question of the kid's own quiz attempt, open or handed in (Master My Mistakes and the
// daily challenge ask through the attempt a question came from). Never in an exam; afterwards only for
// a question of it that waits in Master My Mistakes (docs/adr/0192). That help was read is
// noted, because a question that was right only with help goes to Master My Mistakes (docs/adr/0178).
import { AppError, questionHelp } from '@ig-skool/shared';
import type { z } from 'zod';
import { mayReadClosed, requireKidAttempt } from '../_shared/attempts.ts';
import { attemptQuestions } from '../_shared/attempt_questions.ts';
import type { FunctionSpec } from '../_shared/handler.ts';
import { input, type output } from './schema.ts';

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'question-help',
  guard: { roles: ['kid'] },
  input,
  rateLimit: [
    { max: 60, windowS: 60 },
    { max: 600, windowS: 3600 },
  ],
  async run(ctx, body) {
    const { learning, caller } = ctx;
    const { attempt, assessment } = await requireKidAttempt(learning, caller.id, body.attempt_id);
    const exam = assessment.kind !== 'quiz';
    if (
      exam &&
      (attempt.status === 'in_progress' ||
        !(await learning.listMistakes(caller.id)).some((m) => m.question_id === body.question_id))
    )
      throw new AppError('forbidden', 'No help in an exam.');
    const open =
      attempt.status === 'in_progress'
        ? assessment.published && (await learning.canFinishAttempt(caller.id, attempt.id))
        : await mayReadClosed(ctx, assessment);
    if (!open) throw new AppError('forbidden', 'No access to this lesson.');
    const question = (await attemptQuestions(learning, attempt)).find(
      (q) => q.question_id === body.question_id,
    );
    const key = question && (await learning.getKeys([body.question_id])).get(body.question_id);
    if (!question || !key) throw new AppError('not_found', 'The question is not in this quiz.');
    const options = Array.isArray(question.options)
      ? question.options.flatMap((o: { id?: unknown }) => (typeof o?.id === 'string' ? [o.id] : []))
      : [];
    const help = questionHelp({ ...question, options }, key.answer_key, key.solution_md);
    const text = help.steps[body.step - 1] ?? null;
    if (text !== null || help.removed.length > 0) {
      // Asked again after its answer in the quiz: a later try, in practice or the daily challenge.
      // A question left empty in an exam has no answer, and is a later try all the same.
      const answered =
        exam ||
        (await learning.listAnswers(attempt.id)).some((a) => a.question_id === body.question_id);
      await learning.recordHelp(attempt.id, body.question_id, answered, ctx.now());
    }
    return {
      text_md: text,
      removed: help.removed,
      more: body.step < help.steps.length,
    };
  },
};
