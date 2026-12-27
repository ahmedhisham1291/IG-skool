// The vocabulary of question figures (docs/adr/0135): what a lesson pack may write. Every object is
// strict: an unknown field is refused, so nothing can hide in a figure.
import { z } from 'zod';
import { bars, frequency, grid, line, numberLine, pie, scatter } from './charts.ts';
import { label } from './fields.ts';
import { bearings, lines, shape } from './geometry.ts';
import {
  bricks,
  family,
  machine,
  outcomes,
  pattern,
  spinner,
  stem,
  strips,
  table,
  tree,
  venn,
} from './sets.ts';
import { net, solid, views } from './solids.ts';

export const singleFigureSchema = z.discriminatedUnion('kind', [
  grid,
  bars,
  frequency,
  line,
  pie,
  scatter,
  stem,
  table,
  numberLine,
  shape,
  lines,
  bearings,
  solid,
  net,
  views,
  tree,
  machine,
  spinner,
  bricks,
  strips,
  pattern,
  outcomes,
  family,
  venn,
]);

/** 2 to 4 lettered panels ("which graph?", two pie charts to compare). */
export const panelsOf = <S extends z.ZodType>(figure: S) => ({
  panels: z.array(z.strictObject({ label, figure })).min(2).max(4),
  columns: z.union([z.literal(1), z.literal(2)]).default(2),
});

/** Largest figure, in bytes of its JSON: as a pack writes it, and as a phone gets it. */
export const FIGURE_MAX_BYTES = 8 * 1024;

export const figureSchema = z.union([
  singleFigureSchema,
  z.strictObject(panelsOf(singleFigureSchema)),
]);

export type Single = z.output<typeof singleFigureSchema>;
export type Figure = z.output<typeof figureSchema>;
export type FigureInput = z.input<typeof figureSchema>;
export type FigureKind = Single['kind'];
export type FigureOf<K extends FigureKind> = Extract<Single, { kind: K }>;
/** The figures of a figure: itself, or its panels'. */
export const singlesOf = (f: Figure): Single[] =>
  'panels' in f ? f.panels.map((p) => p.figure) : [f];
