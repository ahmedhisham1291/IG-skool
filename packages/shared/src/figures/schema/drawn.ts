// The drawn form of a figure: all that a phone gets (docs/adr/0135, "Security"). It holds what the
// picture shows and nothing else. Label texts are ready to print, an unknown is only its letter,
// and geometry is a proportion out of 1000, never a true measure. compile/ makes it from the
// author's form; the drawing, the description and the functions read only this form.
import { z } from 'zod';
import {
  bars,
  frequency,
  gridCommon,
  gridHolds,
  line,
  lineStyle,
  numberLine,
  scatter,
} from './charts.ts';
import { bounded, label, pt, short, title, OUTSIDE } from './fields.ts';
import { size, sketch, written } from './drawn-fields.ts';
import { drawnBearings, drawnLines, drawnNet, drawnShape, drawnSolid } from './drawn-geometry.ts';
import { panelsOf } from './index.ts';
import {
  brickRows,
  family,
  MAPPING_OUTSIDE,
  mappingEnds,
  mappingHolds,
  outcomes,
  pattern,
  stem,
  steps,
  table,
  tree,
  venn,
} from './sets.ts';

/** The version of the drawn form, written in every stored figure. */
export const DRAWN_VERSION = 1;

export const drawnGrid = z
  .strictObject({
    ...gridCommon,
    /** The part of each line on the grid. */
    lines: z
      .array(z.strictObject({ from: pt, to: pt, name: label.optional(), style: lineStyle }))
      .max(4),
    curves: z
      .array(z.strictObject({ points: z.array(pt).min(2).max(41), name: label.optional() }))
      .max(2),
  })
  .refine(gridHolds, OUTSIDE);

export const drawnPie = z.strictObject({
  kind: z.literal('pie'),
  title,
  sketch,
  sectors: z
    .array(
      z.strictObject({
        name: label,
        sweep: z.number().positive().max(360),
        text: written.optional(),
      }),
    )
    .min(2)
    .max(6),
});

export const drawnViews = z.strictObject({
  kind: z.literal('views'),
  /** Rows of squares from the top down, `#` or `.`; no name when the question asks which view it is. */
  views: z
    .array(
      z.strictObject({
        name: z.enum(['Plan', 'Front', 'Side']).optional(),
        rows: z
          .array(bounded(5).regex(/^[#.]{1,5}$/))
          .min(1)
          .max(5),
      }),
    )
    .min(1)
    .max(3),
});

export const drawnMachine = z.strictObject({
  kind: z.literal('machine'),
  machine: z.discriminatedUnion('form', [
    steps,
    /** The arrows drawn, from an input to its output. The rule is not in the figure. */
    z
      .strictObject({ ...mappingEnds, arrows: z.array(pt).min(1).max(8) })
      .refine((m) => mappingHolds(m, m.arrows.flat()), MAPPING_OUTSIDE),
  ]),
});

export const drawnSpinner = z
  .strictObject({
    kind: z.literal('spinner'),
    sectors: z
      .array(z.strictObject({ name: short, sweep: z.number().positive().max(360) }))
      .min(2)
      .max(12),
    pointer: z.number().int().min(0).max(11),
  })
  .refine((s) => s.pointer < s.sectors.length, { message: 'The pointer is on a sector' });
export const drawnBricks = z.strictObject({ kind: z.literal('bricks'), rows: brickRows });
export const drawnStrips = z.strictObject({
  kind: z.literal('strips'),
  strips: z
    .array(
      z.strictObject({
        name: label.optional(),
        parts: z
          .array(
            z.strictObject({
              width: size,
              text: short.optional(),
              fill: z.enum(['none', 'shaded', 'second']),
            }),
          )
          .min(1)
          .max(12),
      }),
    )
    .min(1)
    .max(4),
});

export const drawnSingleSchema = z.discriminatedUnion('kind', [
  drawnGrid,
  bars,
  frequency,
  line,
  drawnPie,
  scatter,
  stem,
  table,
  numberLine,
  drawnShape,
  drawnLines,
  drawnBearings,
  drawnSolid,
  drawnNet,
  drawnViews,
  tree,
  drawnMachine,
  drawnSpinner,
  drawnBricks,
  drawnStrips,
  pattern,
  outcomes,
  family,
  venn,
]);

/** What `questions.figure` and `question_keys.solution_figure` hold, and what a client is sent. */
export const drawnFigureSchema = z.union([
  z.strictObject({ v: z.literal(DRAWN_VERSION), figure: drawnSingleSchema }),
  z.strictObject({ v: z.literal(DRAWN_VERSION), ...panelsOf(drawnSingleSchema) }),
]);

export { FULL } from './drawn-fields.ts';
export type DrawnSingle = z.output<typeof drawnSingleSchema>;
export type DrawnFigure = z.output<typeof drawnFigureSchema>;
export type DrawnOf<K extends DrawnSingle['kind']> = Extract<DrawnSingle, { kind: K }>;
/** The figures of a drawn figure: the one, or its panels'. */
export const drawnSingles = (f: DrawnFigure): DrawnSingle[] =>
  'panels' in f ? f.panels.map((p) => p.figure) : [f.figure];
