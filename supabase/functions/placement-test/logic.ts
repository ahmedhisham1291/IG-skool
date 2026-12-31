// placement-test: one question of each chapter of a book, to find where a kid should begin
// (docs/adr/0176).
// - begin: draws a new test in place of the older one and sends its questions.
// - draw: the questions of the test that wait for an answer, to go on with it.
// - answer: marks one of them, once, and answers with the worked solution. Anything else is
//   not_found, so this reads the key of no other question.
// No attempt, no grade, no points.
import { AppError } from '@ig-skool/shared';
import type { z } from 'zod';
import type { Ctx, FunctionSpec } from '../_shared/handler.ts';
import { markRound, sendRound } from '../_shared/rounds.ts';
import { input, type output } from './schema.ts';

type Input = z.infer<typeof input>;
type Output = z.infer<typeof output>;

const NAME = 'placement-test';

async function draw(ctx: Ctx): Promise<Output> {
  const all = await ctx.learning.listPlacement(ctx.caller.id);
  const open = all.filter((q) => q.is_correct === null);
  return {
    total: all.length,
    answered: all.length - open.length,
    questions: await sendRound(ctx, NAME, open),
  };
}

async function answer(ctx: Ctx, body: Extract<Input, { action: 'answer' }>): Promise<Output> {
  const { learning, caller } = ctx;
  const item = (await learning.listPlacement(caller.id)).find(
    (q) => q.question_id === body.question_id && q.is_correct === null,
  );
  const marked = item && (await markRound(ctx, NAME, item, body.answer));
  // Of two answers at once, one is refused.
  if (
    !marked ||
    !(await learning.recordPlacement(caller.id, body.question_id, marked.right, ctx.now()))
  )
    throw new AppError('not_found', 'Not an open question of the test.');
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
  async run(ctx, body) {
    if (body.action === 'answer') return answer(ctx, body);
    if (body.action === 'begin') await ctx.learning.drawPlacement(ctx.caller.id, body.book);
    return draw(ctx);
  },
};
