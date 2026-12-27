// Question figures on their way out (docs/adr/0135): only drawn forms, only while the switch
// `feature.question_figures` is on (a notice stands in for each while it is off), and the solution's figure only beside the worked solution.
import { type ClientFigure, readDrawnFigure, UNKNOWN_FIGURE } from '@ig-skool/shared';
import type { Ctx } from './handler.ts';
import type { AssessmentQuestion, QuestionKey } from './learning_ports.ts';

/**
 * A stored figure as a client may see it, null without one. Only a drawn form passes, read again
 * by its strict schema: an author's form or an unknown field in the row is not sent, and the app
 * shows that it cannot draw the picture.
 */
export function publicFigure(stored: unknown): ClientFigure | null {
  if (stored === null || stored === undefined) return null;
  return readDrawnFigure(stored) ?? UNKNOWN_FIGURE;
}

/** The worked solution, with its picture when it has one: they are always sent together. */
export function solutionOf(key: QuestionKey): {
  solution_md: string;
  solution_figure?: ClientFigure;
} {
  const figure = publicFigure(key.solution_figure);
  return { solution_md: key.solution_md, ...(figure ? { solution_figure: figure } : {}) };
}

type FigureCtx = Pick<Ctx, 'log' | 'steps'>;
const isSet = (stored: unknown) => stored !== null && stored !== undefined;

/**
 * Puts the notice of a missing picture in place of each stored figure while the switch is off, so
 * that no question speaks of a picture the kid is not told about. While it is on, logs each stored
 * one that no app can draw, by its question's id alone. Rows without a figure cost no read of the
 * switch.
 */
async function sendable<R extends { question_id: string }>(
  ctx: FigureCtx,
  event: string,
  rows: readonly R[],
  column: keyof R,
): Promise<R[]> {
  if (!rows.some((r) => isSet(r[column]))) return [...rows];
  if (!(await ctx.steps.featureOn('question_figures')))
    return rows.map((r) => (isSet(r[column]) ? { ...r, [column]: UNKNOWN_FIGURE } : r));
  for (const r of rows)
    if (isSet(r[column]) && !readDrawnFigure(r[column]))
      ctx.log.error(event, { question: r.question_id });
  return [...rows];
}

/** The questions, with the figures that may be sent. */
export const withSendableFigures = (
  ctx: FigureCtx,
  name: string,
  questions: readonly AssessmentQuestion[],
): Promise<AssessmentQuestion[]> => sendable(ctx, `${name}.figure_unreadable`, questions, 'figure');

/** The keys, with the solution figures that may be sent. */
export async function withSendableSolutions(
  ctx: FigureCtx,
  name: string,
  keys: ReadonlyMap<string, QuestionKey>,
): Promise<Map<string, QuestionKey>> {
  const event = `${name}.solution_figure_unreadable`;
  const rows = await sendable(ctx, event, [...keys.values()], 'solution_figure');
  return new Map(rows.map((k) => [k.question_id, k]));
}
