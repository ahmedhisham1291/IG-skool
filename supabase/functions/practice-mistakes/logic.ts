// practice-mistakes: a kid tries again the questions they did not solve in a quiz (docs/adr/0160) or an exam
// (docs/adr/0192), or solved only with help.
// - draw: a round of at most PRACTICE_ROUND of them, of every chapter or of the one asked for
//   (docs/adr/0195), without key or solution. Those not practised
//   yet come first, the newest mistake first; then the ones practised longest ago.
// - answer: marks one of them and answers with the worked solution. Right without help closes the
//   mistake; wrong, or right with help (docs/adr/0178), leaves it open for another round. A question that is no open mistake of the kid is not_found,
//   so this can never be used to read the key of any other question.
// Nothing here touches an attempt, a grade or the completion of a lesson.
import { AppError, PRACTICE_ROUND } from '@ig-skool/shared';
import type { z } from 'zod';
import type { Ctx, FunctionSpec } from '../_shared/handler.ts';
import type { Mistake } from '../_shared/learning_ports.ts';
import { markRound, sendAttemptRound } from '../_shared/rounds.ts';
import { input, type output } from './schema.ts';

type Input = z.infer<typeof input>;
type Output = z.infer<typeof output>;

/** Never practised first, newest mistake first; then the one practised longest ago. */
function byNeed(a: Mistake, b: Mistake): number {
  if (a.practised_at === null && b.practised_at === null)
    return b.missed_at.localeCompare(a.missed_at) || a.question_id.localeCompare(b.question_id);
  if (a.practised_at === null) return -1;
  if (b.practised_at === null) return 1;
  return a.practised_at.localeCompare(b.practised_at);
}

async function draw(ctx: Ctx, sectionId: string | undefined): Promise<Output> {
  const all = await ctx.learning.listMistakes(ctx.caller.id);
  const chapter = sectionId && (await ctx.learning.lessonIdsOfSection(sectionId));
  const open = chapter ? all.filter((m) => chapter.has(m.lesson_id)) : all;
  const round = [...open].sort(byNeed).slice(0, PRACTICE_ROUND);
  const isOpen = new Map(round.map((m) => [m.question_id, m.lesson_open]));
  const questions = await sendAttemptRound(ctx, 'practice-mistakes', round);
  return {
    total: open.length,
    questions: questions.map((q) => ({ ...q, lesson_open: isOpen.get(q.question_id) ?? true })),
  };
}

async function answer(ctx: Ctx, body: Extract<Input, { action: 'answer' }>): Promise<Output> {
  const { learning, caller } = ctx;
  const mistake = (await learning.listMistakes(caller.id)).find(
    (m) => m.question_id === body.question_id,
  );
  const marked = mistake && (await markRound(ctx, 'practice-mistakes', mistake, body.answer));
  if (!marked) throw new AppError('not_found', 'Not an open mistake.');
  const helped = await learning.takePracticeHelp(mistake.attempt_id, body.question_id);
  await learning.recordPractice(caller.id, body.question_id, marked.right && !helped, ctx.now());
  return { result: marked.result };
}

export const spec: FunctionSpec<typeof input, Output> = {
  name: 'practice-mistakes',
  guard: { roles: ['kid'] },
  input,
  rateLimit: [
    { max: 60, windowS: 60 },
    { max: 1000, windowS: 3600 },
  ],
  run: (ctx, body) => (body.action === 'draw' ? draw(ctx, body.section_id) : answer(ctx, body)),
};
