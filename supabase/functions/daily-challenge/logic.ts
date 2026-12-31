// daily-challenge: five questions a day from the quizzes of lessons the kid finished (docs/adr/0172).
// - draw: today's questions that are not answered yet, without key or solution, and how far it is. SQL
//   draws the five at the first call of the day; with too few to ask there is no challenge.
// - answer: marks one of them, once, and answers with the worked solution. Anything that is not an
//   open question of the kid's challenge is not_found, so this reads the key of nothing else.
// Nothing here touches an attempt, a grade or the completion of a lesson.
import { AppError } from '@ig-skool/shared';
import type { z } from 'zod';
import type { Ctx, FunctionSpec } from '../_shared/handler.ts';
import { markRound, sendAttemptRound } from '../_shared/rounds.ts';
import { input, type output } from './schema.ts';

type Input = z.infer<typeof input>;
type Output = z.infer<typeof output>;

const NAME = 'daily-challenge';

async function draw(ctx: Ctx): Promise<Output> {
  const five = await ctx.learning.drawDaily(ctx.caller.id);
  const open = five.filter((q) => q.is_correct === null);
  return {
    total: five.length,
    answered: five.length - open.length,
    right: five.filter((q) => q.is_correct === true).length,
    questions: await sendAttemptRound(ctx, NAME, open),
  };
}

async function answer(ctx: Ctx, body: Extract<Input, { action: 'answer' }>): Promise<Output> {
  const { learning, caller } = ctx;
  const item = await learning.openDaily(caller.id, body.question_id);
  const marked = item && (await markRound(ctx, NAME, item, body.answer));
  // The write counts only while the question is open: of two answers at once, one is refused.
  if (!marked || !(await learning.recordDaily(caller.id, item, marked.right, ctx.now())))
    throw new AppError('not_found', 'Not an open question of the challenge.');
  // Help read here says nothing about the next try in Master My Mistakes.
  await learning.takePracticeHelp(item.attempt_id, body.question_id);
  return { result: marked.result };
}

export const spec: FunctionSpec<typeof input, Output> = {
  name: NAME,
  guard: { roles: ['kid'] },
  input,
  rateLimit: [
    { max: 60, windowS: 60 },
    { max: 300, windowS: 3600 },
  ],
  run: (ctx, body) => (body.action === 'draw' ? draw(ctx) : answer(ctx, body)),
};
