// The worked examples of docs/question-figures/examples.json, for the tests of src/figures. It is not under src, so it is not copied to the functions.
import { type LessonPack, parseLessonPack, type PackQuestion } from '../src/lesson-pack/pack.ts';
import examples from '../../../docs/question-figures/examples.json' with { type: 'json' };
import { compileFigure, repeatable } from '../src/figures/compile/index.ts';
import type { DrawnFigure } from '../src/figures/schema/drawn.ts';
import { type FigureInput, figureSchema } from '../src/figures/schema/index.ts';

export type RawQuestion = Record<string, unknown> & { ref: string };
export const RAW = Object.values(examples).flat() as unknown as RawQuestion[];

export const packOf = (questions: readonly unknown[]) =>
  parseLessonPack(
    JSON.stringify({
      format: 'ig-skool/lesson-pack',
      version: 1,
      lesson: { title: 'Figures', skill: [] },
      questions,
    }),
  );
export function goodPack(questions: readonly unknown[]): LessonPack {
  const parsed = packOf(questions);
  if (!parsed.ok) throw new Error(parsed.issues.map((i) => `${i.path}: ${i.message}`).join('\n'));
  return parsed.pack;
}
export const example = (ref: string): RawQuestion => {
  const found = RAW.find((q) => q.ref === ref);
  if (!found) throw new Error(`No example ${ref}`);
  return structuredClone(found);
};
/** An example without some of its fields. */
export const without = (ref: string, ...fields: string[]) =>
  Object.fromEntries(Object.entries(example(ref)).filter(([k]) => !fields.includes(k)));
export const question = (ref: string): PackQuestion => {
  const [q] = goodPack([example(ref)]).questions;
  if (!q) throw new Error(ref);
  return q;
};
/** The issues a pack of one changed question is refused with, joined. */
export function refusal(q: unknown): string {
  const parsed = packOf([q]);
  return parsed.ok ? '' : parsed.issues.map((i) => `${i.path}: ${i.message}`).join('\n');
}
export const draw = (figure: FigureInput, seed = 1): DrawnFigure =>
  compileFigure(figureSchema.parse(figure), repeatable(seed)).figure;
/** The single drawn figure of a kind. */
export function drawnOf<K extends string>(figure: FigureInput, kind: K, seed = 1) {
  const f = draw(figure, seed);
  if ('panels' in f || f.figure.kind !== kind) throw new Error(`Not one ${kind}`);
  return f.figure as Extract<typeof f.figure, { kind: K }>;
}
