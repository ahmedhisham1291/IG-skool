// practice-mistakes: a kid tries again the quiz questions they last answered wrong (docs/adr/0160).
// - draw: a round of at most PRACTICE_ROUND of them, without key or solution. Those not practised
//   yet come first, the newest mistake first; then the ones practised longest ago.
// - answer: marks one of them and answers with the worked solution. Right closes the mistake, wrong
//   leaves it open for another round. A question that is no open mistake of the kid is not_found,
//   so this can never be used to read the key of any other question.
// Nothing here touches an attempt, a grade or the completion of a lesson.
import { AppError, PRACTICE_ROUND } from '@ig-skool/shared';
import type { z } from 'zod';
import { markOne, toMarkedAnswer, toPublicQuestion, withImageLinks } from '../_shared/attempts.ts';
import { withSendableFigures, withSendableSolutions } from '../_shared/figures.ts';
import type { Ctx, FunctionSpec } from '../_shared/handler.ts';
import type {
  AssessmentQuestion,
  Mistake,
  QuestionContent,
  StoredAnswer,
} from '../_shared/learning_ports.ts';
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

function asked(content: QuestionContent, mistake: Mistake, position: number): AssessmentQuestion {
  return { ...content, marks: mistake.marks, position, slot: null };
}

async function draw(ctx: Ctx): Promise<Output> {
  const { learning, caller } = ctx;
  const open = await learning.listMistakes(caller.id);
  const round = [...open].sort(byNeed).slice(0, PRACTICE_ROUND);
  const [contents, titles] = await Promise.all([
    learning.getQuestions(round.map((m) => m.question_id)),
    learning.lessonTitles([...new Set(round.map((m) => m.lesson_id))]),
  ]);
  const rows = round.flatMap((m) => {
    const content = contents.get(m.question_id);
    return content ? [{ mistake: m, content }] : [];
  });
  const questions = await withSendableFigures(
    ctx,
    'practice-mistakes',
    rows.map((r, i) => asked(r.content, r.mistake, i + 1)),
  );
  const linked = await withImageLinks(learning, questions.map(toPublicQuestion), ctx.now());
  return {
    total: open.length,
    questions: linked.map((q, i) => {
      const { lesson_id, attempt_id } = rows[i]!.mistake;
      return { ...q, lesson_id, lesson_title: titles.get(lesson_id) ?? '', attempt_id };
    }),
  };
}

async function answer(ctx: Ctx, body: Extract<Input, { action: 'answer' }>): Promise<Output> {
  const { learning, caller } = ctx;
  const mistake = (await learning.listMistakes(caller.id)).find(
    (m) => m.question_id === body.question_id,
  );
  const content =
    mistake && (await learning.getQuestions([body.question_id])).get(body.question_id);
  if (!mistake || !content) throw new AppError('not_found', 'Not an open mistake.');
  const question = asked(content, mistake, 1);
  const keys = await withSendableSolutions(
    ctx,
    'practice-mistakes',
    await learning.getKeys([question.question_id]),
  );
  const now = ctx.now();
  const marked = markOne(question, keys, body.answer);
  await learning.recordPractice(caller.id, question.question_id, marked.is_correct, now);
  const given: StoredAnswer = {
    attempt_id: mistake.attempt_id,
    question_id: question.question_id,
    answer: body.answer,
    ...marked,
    answered_at: now.toISOString(),
  };
  return { result: toMarkedAnswer(question, keys, given) };
}

export const spec: FunctionSpec<typeof input, Output> = {
  name: 'practice-mistakes',
  guard: { roles: ['kid'] },
  input,
  rateLimit: [
    { max: 60, windowS: 60 },
    { max: 1000, windowS: 3600 },
  ],
  run: (ctx, body) => (body.action === 'draw' ? draw(ctx) : answer(ctx, body)),
};
