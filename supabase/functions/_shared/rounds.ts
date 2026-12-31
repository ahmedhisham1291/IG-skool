// A round of single questions outside an attempt: Master My Mistakes (docs/adr/0160) and the daily
// challenge (docs/adr/0172), whose questions come from a quiz attempt of the kid, through which their
// pictures are read; and the placement test (docs/adr/0176), whose questions have no picture file.
import type { AnswerInput, AttemptQuestion } from '@ig-skool/shared';
import { markOne, toMarkedAnswer, toPublicQuestion, withImageLinks } from './attempts.ts';
import { withSendableFigures, withSendableSolutions } from './figures.ts';
import type { Ctx } from './handler.ts';
import type { AssessmentQuestion, QuestionContent } from './learning_ports.ts';

export interface RoundItem {
  question_id: string;
  lesson_id: string;
  marks: number;
}

/** A question of a round with the lesson it is from. */
export type RoundQuestion = AttemptQuestion & { lesson_id: string; lesson_title: string };

function asked(content: QuestionContent, item: RoundItem, position: number): AssessmentQuestion {
  return { ...content, marks: item.marks, position, slot: null };
}

/** The questions as a kid gets them: no key and no solution, with their lesson. */
export async function sendRound(
  ctx: Ctx,
  name: string,
  items: readonly RoundItem[],
): Promise<RoundQuestion[]> {
  const { learning } = ctx;
  const [contents, titles] = await Promise.all([
    learning.getQuestions(items.map((i) => i.question_id)),
    learning.lessonTitles([...new Set(items.map((i) => i.lesson_id))]),
  ]);
  const rows = items.flatMap((item) => {
    const content = contents.get(item.question_id);
    return content ? [{ item, content }] : [];
  });
  const questions = await withSendableFigures(
    ctx,
    name,
    rows.map((r, i) => asked(r.content, r.item, i + 1)),
  );
  const linked = await withImageLinks(learning, questions.map(toPublicQuestion), ctx.now());
  return linked.map((q, i) => {
    const { lesson_id } = rows[i]!.item;
    return { ...q, lesson_id, lesson_title: titles.get(lesson_id) ?? '' };
  });
}

/** The same with the attempt each question was asked in, which renews its picture. */
export async function sendAttemptRound(
  ctx: Ctx,
  name: string,
  items: readonly (RoundItem & { attempt_id: string })[],
) {
  const attempts = new Map(items.map((i) => [i.question_id, i.attempt_id]));
  return (await sendRound(ctx, name, items)).map((q) => ({
    ...q,
    attempt_id: attempts.get(q.question_id)!,
  }));
}

/** Marks one answer; null when the question is gone. Nothing is stored here. */
export async function markRound(ctx: Ctx, name: string, item: RoundItem, given: AnswerInput) {
  const { learning } = ctx;
  const content = (await learning.getQuestions([item.question_id])).get(item.question_id);
  if (!content) return null;
  const question = asked(content, item, 1);
  const keys = await withSendableSolutions(
    ctx,
    name,
    await learning.getKeys([question.question_id]),
  );
  const marked = markOne(question, keys, given);
  const result = toMarkedAnswer(question, keys, {
    attempt_id: '',
    question_id: question.question_id,
    answer: given,
    ...marked,
    answered_at: ctx.now().toISOString(),
  });
  return { result, right: marked.is_correct };
}
