// The figure fields of a pack's question (docs/adr/0135). A pack whose figure says more than its
// picture, or gives the answer away, is refused when it is read: by CI, by the panel and by the
// publishing function alike.
import { z } from 'zod';
import type { AuthoredQuestion } from '../lesson-pack/question.ts';
import { figureKeyProblem } from './check/index.ts';
import { acceptedNumber, numbersIn } from './check/key.ts';
import { figureCheckSchema } from './check/schema.ts';
import { compileFigure, FigureError, repeatable } from './compile/index.ts';
import type { RandomSource } from './compile/random.ts';
import { layoutProblems } from './layout.ts';
import type { DrawnFigure } from './schema/drawn.ts';
import { type Figure, FIGURE_MAX_BYTES, figureSchema } from './schema/index.ts';
import { figureNumbers } from './secrecy.ts';

export const FIGURE_FIELDS = [
  'figure',
  'solution_figure',
  'figure_check',
  'figure_reads_answer',
] as const;

const jsonBytes = (value: unknown) => new TextEncoder().encode(JSON.stringify(value)).length;
const tooLarge = `A figure is at most ${FIGURE_MAX_BYTES / 1024} KB`;
/** The size is looked at first, so that a huge figure is never worked on. */
const figureField = z
  .unknown()
  .refine((v) => jsonBytes(v ?? null) <= FIGURE_MAX_BYTES, { message: tooLarge, abort: true })
  .pipe(figureSchema);

export const packFigureFieldsSchema = z.strictObject({
  /** The picture shown with the question. */
  figure: figureField.optional(),
  /** The picture shown with the worked solution. */
  solution_figure: figureField.optional(),
  /** What to work out from the figure, compared with the key in CI. */
  figure_check: figureCheckSchema.optional(),
  /** Reading the answer off the figure is the task. */
  figure_reads_answer: z.literal(true).optional(),
});
export type PackFigureFields = z.output<typeof packFigureFieldsSchema>;

type Keyed = Pick<AuthoredQuestion, 'type' | 'answer_key' | 'options'>;

/**
 * Each way the answer can be put in numbers: the value, an accepted form that is a number, or all the
 * numbers of the right option's text (`$x = 5$`, `$4 \le m < 6$`).
 */
function keyNumbers(q: Keyed): number[][] {
  if (q.type === 'numeric') return [[(q.answer_key as { value: number }).value]];
  if (q.type === 'mcq') {
    const { correct } = q.answer_key as { correct: string };
    const right = q.options?.find((o) => o.id === correct);
    // The 8 of "Class 8B" is part of a name.
    const numbers = numbersIn((right?.text_md ?? '').replace(/\d{1,9}[A-Z]/g, ''));
    return numbers.length > 0 ? [numbers] : [];
  }
  return (q.answer_key as { accepted: string[] }).accepted
    .map(acceptedNumber)
    .flatMap((v) => (Number.isNaN(v) ? [] : [[v]]));
}

/** Measures that a ruler or a protractor would find on a figure drawn to scale. */
const HIDDEN = ['angle', 'length', 'sector_angle'];

/** Whether a figure can be drawn does not depend on chance, so any numbers do for the asking. */
const tryCompile = (f: Figure) => {
  try {
    return { ok: true as const, ...compileFigure(f, repeatable()) };
  } catch (error) {
    if (error instanceof FigureError) return { ok: false as const, message: error.message };
    throw error;
  }
};

/** Why these fields cannot go with this question, by field; empty when they can. */
export function figureFieldProblems(
  q: Keyed,
  f: PackFigureFields,
): { field: string; message: string }[] {
  const out: { field: string; message: string }[] = [];
  const say = (field: (typeof FIGURE_FIELDS)[number], message: string) =>
    out.push({ field, message });
  if (f.solution_figure) {
    const solution = tryCompile(f.solution_figure);
    if (!solution.ok) say('solution_figure', solution.message);
    else if (jsonBytes(solution.figure) > FIGURE_MAX_BYTES) say('solution_figure', tooLarge);
  }
  if (!f.figure) {
    if (f.figure_check || f.figure_reads_answer) say('figure', 'There is no figure to check');
    return out;
  }
  if (!f.figure_check)
    say(
      'figure_check',
      'Say what to work out from the figure, or "by_eye" with the reason a machine cannot',
    );
  const drawn = tryCompile(f.figure);
  if (!drawn.ok) {
    say('figure', drawn.message);
    return out;
  }
  if (jsonBytes(drawn.figure) > FIGURE_MAX_BYTES) say('figure', tooLarge);
  if (f.figure_reads_answer) return out;
  // Letters that only name angles (which one is corresponding to b?) hide no measure.
  const names = f.figure_check !== undefined && 'pair' in f.figure_check;
  if (!drawn.hidesLetters && !names)
    say(
      'figure',
      'A letter marks a measure the kid works out: use "scale": "sketch", or it can be measured',
    );
  const asked = f.figure_check && 'measure' in f.figure_check ? f.figure_check.measure : '';
  if (HIDDEN.includes(asked) && drawn.letters.length === 0)
    say(
      'figure',
      `The ${asked.replace('sector_', '')} asked for has no letter on the figure: mark it, so that it is drawn out of scale`,
    );
  if (asked === 'bearing' && !drawn.sketch)
    say('figure', 'The bearing asked for can be measured: use "scale": "sketch"');
  const shown = figureNumbers(drawn.figure);
  const stands = (k: number) =>
    shown.some((v) => Math.abs(v - k) < 1e-9 * Math.max(1, Math.abs(k)));
  const given = keyNumbers(q).find((numbers) => numbers.every(stands));
  if (given)
    say(
      'figure',
      `The answer ${given.join(', ')} stands in the figure; if reading it off is the task, say "figure_reads_answer": true`,
    );
  return out;
}

/** How often a sketch is drawn again when its texts would touch. */
const DRAWS = 30;
/** The drawn form, with the first of a few random sketches on which every text can be read. */
export function legibleFigure(f: Figure, random: RandomSource): DrawnFigure {
  let drawn = compileFigure(f, random);
  for (let i = 1; drawn.sketch && i < DRAWS && layoutProblems(drawn.figure).length > 0; i++)
    drawn = compileFigure(f, random);
  return drawn.figure;
}

/** What CI says of a question's figures beside that: its key, and texts that cannot be read. */
export function checkQuestionFigures(q: Keyed & PackFigureFields): string[] {
  const out: string[] = [];
  if (q.figure && q.figure_check) {
    const problem = figureKeyProblem(q.figure, q.figure_check, q);
    if (problem) out.push(`figure_check: ${problem}`);
  }
  for (const field of ['figure', 'solution_figure'] as const) {
    const figure = q[field];
    if (figure)
      out.push(...layoutProblems(legibleFigure(figure, repeatable())).map((p) => `${field} ${p}`));
  }
  return out;
}

/** Whether any question of a pack or unit test has a figure (feature.question_figures). */
export const carriesFigure = (questions: readonly PackFigureFields[] | undefined): boolean =>
  (questions ?? []).some((q) => q.figure !== undefined || q.solution_figure !== undefined);

/** What the import stores of a question's figures. */
export interface StoredFigures {
  /** `questions.figure`: what a kid may see before answering. */
  figure: DrawnFigure | null;
  /** `question_keys.solution_figure`: sent only with the worked solution. */
  solution_figure: DrawnFigure | null;
  /** `question_keys.figure_source`: the author's own form, beside the key and never sent. */
  figure_source: PackFigureFields;
}

/**
 * A pack or unit test as the database takes it: the figures drawn, the author's form apart. A pack
 * without figures is returned as it is. `random` must be a cryptographic source: it decides how each
 * sketch is out of scale, and what is stored is what every kid sees from then on.
 */
export function withStoredFigures<
  Q extends PackFigureFields,
  P extends { questions?: Q[] | undefined },
>(
  pack: P,
  random: RandomSource,
): Omit<P, 'questions'> & {
  questions?: (Omit<Q, keyof PackFigureFields> & Partial<StoredFigures>)[];
} {
  const { questions, ...rest } = pack;
  if (!questions) return rest;
  return {
    ...rest,
    questions: questions.map((question) => {
      const { figure, solution_figure, figure_check, figure_reads_answer, ...body } = question;
      if (!figure && !solution_figure) return body;
      const source = {
        ...(figure ? { figure } : {}),
        ...(solution_figure ? { solution_figure } : {}),
        ...(figure_check ? { figure_check } : {}),
        ...(figure_reads_answer ? { figure_reads_answer } : {}),
      };
      return {
        ...body,
        figure: figure ? legibleFigure(figure, random) : null,
        solution_figure: solution_figure ? legibleFigure(solution_figure, random) : null,
        figure_source: source,
      };
    }),
  };
}
