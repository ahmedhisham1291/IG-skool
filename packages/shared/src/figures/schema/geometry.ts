// The kinds the author names by their measures: shapes, lines and angles, bearings. None of them
// reaches a phone in this form: compile/ works out what is drawn (drawn.ts).
import { z } from 'zod';
import { ang, label, n, name, names, pair, pos, pt, scale, short, triple, unit } from './fields.ts';

const place = {
  at: pt.optional(),
  turn: z.number().min(-360).max(360).optional(),
  names: names.optional(),
  fill: z.enum(['none', 'shaded', 'cut']).default('none'),
};
const corner = z.number().min(1).max(178);
const part = z.discriminatedUnion('shape', [
  z.strictObject({
    shape: z.literal('triangle'),
    ...place,
    given: z.union([
      /** AB, BC, CA. */
      z
        .strictObject({ sides: z.tuple([pos, pos, pos]) })
        .refine(({ sides: [a, b, c] }) => a < b + c && b < a + c && c < a + b, {
          message: 'These sides do not close',
        }),
      z
        .strictObject({ base: pos, left_angle: corner, right_angle: corner })
        .refine((g) => g.left_angle + g.right_angle < 179, {
          message: 'These angles do not close',
        }),
      z.strictObject({ base: pos, left_angle: corner, left_side: pos }),
      z.strictObject({ base: pos, height: pos, apex: n }),
    ]),
  }),
  z.strictObject({ shape: z.literal('rectangle'), ...place, width: pos, height: pos }),
  z.strictObject({ shape: z.literal('parallelogram'), ...place, base: pos, height: pos, shift: n }),
  z.strictObject({
    shape: z.literal('trapezium'),
    ...place,
    base: pos,
    top: pos,
    height: pos,
    shift: n,
  }),
  z.strictObject({ shape: z.literal('kite'), ...place, width: pos, up: pos, down: pos }),
  z.strictObject({
    shape: z.literal('regular'),
    ...place,
    sides: z.number().int().min(3).max(12),
    side: pos,
  }),
  z.strictObject({ shape: z.literal('polygon'), ...place, points: z.array(pt).min(3).max(12) }),
  z.strictObject({ shape: z.literal('circle'), ...place, radius: pos }),
  z.strictObject({ shape: z.literal('semicircle'), ...place, radius: pos }),
  z.strictObject({ shape: z.literal('quarter'), ...place, radius: pos }),
]);

/**
 * Extra named points: part of the way along a side (`ratio` over 1 makes the side longer), or on
 * a circle at an angle (null: its centre).
 */
const extra = z.union([
  z.strictObject({ name, on: pair, ratio: z.number().min(-2).max(3) }),
  z.strictObject({
    name,
    circle: z.number().int().min(0).max(5),
    angle: z.number().min(0).max(360).nullable(),
  }),
]);

export const shape = z.strictObject({
  kind: z.literal('shape'),
  unit: unit.optional(),
  scale,
  parts: z.array(part).min(1).max(6),
  points: z.array(extra).max(6).default([]),
  lines: z
    .array(z.strictObject({ from: name, to: name, dashed: z.boolean().default(false) }))
    .max(8)
    .default([]),
  /** Without `text` the length is measured from the figure's own numbers and written with the unit. */
  lengths: z
    .array(
      z.strictObject({
        of: pair,
        text: short.optional(),
        decimals: z.number().int().min(0).max(2).default(1),
        arrows: z.boolean().default(false),
      }),
    )
    .max(12)
    .default([]),
  /** A perpendicular from a corner to a side, dashed, with its right-angle mark. */
  heights: z
    .array(z.strictObject({ from: name, to: pair, text: short.optional() }))
    .max(3)
    .default([]),
  /** `ABC` is the angle at B. Without `text` it is measured. */
  angles: z
    .array(
      z.strictObject({ at: triple, text: short.optional(), right: z.boolean().default(false) }),
    )
    .max(10)
    .default([]),
  equal: z.array(z.array(pair).min(2).max(8)).max(3).default([]),
  parallel: z.array(z.array(pair).min(2).max(3)).max(2).default([]),
  round: z
    .array(
      z.strictObject({
        part: z.number().int().min(0).max(5),
        show: z.enum(['radius', 'diameter']),
        text: short.optional(),
      }),
    )
    .max(3)
    .default([]),
  names_shown: z.boolean().default(false),
});

export const spot = z.enum(['above_right', 'above_left', 'below_left', 'below_right']);
export const turn = z.number().min(-60).max(90).default(0);
export const lineNumber = z.number().int().min(1).max(3);
export const lineCount = z.number().int().min(2).max(3).default(2);
export const lines = z.strictObject({
  kind: z.literal('lines'),
  scale,
  figure: z.discriminatedUnion('form', [
    z
      .strictObject({
        form: z.literal('parallel'),
        count: lineCount,
        angle: z.number().min(25).max(155),
        turn,
        labels: z
          .array(z.strictObject({ line: lineNumber, spot, text: short.optional() }))
          .min(1)
          .max(12),
      })
      .refine((f) => f.labels.every((l) => l.line <= f.count), {
        message: 'A label is on a drawn line',
      }),
    z.strictObject({
      form: z.literal('cross'),
      angle: z.number().min(20).max(160),
      turn,
      labels: z
        .array(z.strictObject({ spot, text: short.optional() }))
        .min(1)
        .max(4),
    }),
    /** Angles side by side on a straight line (180°) or around a point (360°). */
    z
      .strictObject({
        form: z.literal('point'),
        angles: z
          .array(z.strictObject({ size: ang, text: short.optional() }))
          .min(2)
          .max(6),
      })
      .refine(
        (f) =>
          [180, 360].some((t) => Math.abs(f.angles.reduce((s, a) => s + a.size, 0) - t) < 1e-6),
        {
          message: 'The angles add up to 180° or 360°',
        },
      ),
  ]),
});

export const bearings = z.strictObject({
  kind: z.literal('bearings'),
  scale,
  unit: unit.optional(),
  start: label,
  legs: z
    .array(
      z.strictObject({
        from: label,
        to: label,
        bearing: z.number().min(0).lt(360),
        distance: pos,
        show_distance: z.boolean().default(false),
      }),
    )
    .min(1)
    .max(5),
  north: z.array(label).min(1).max(5),
  angles: z
    .array(z.strictObject({ at: label, to: label, text: short.optional() }))
    .max(4)
    .default([]),
  join: z
    .array(z.tuple([label, label]))
    .max(3)
    .default([]),
});
