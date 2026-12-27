// The drawn form of shapes, lines and angles, bearings, solids and nets (drawn.ts).
import { z } from 'zod';
import { part, size, sketch, spotAt, written } from './drawn-fields.ts';
import { label, name } from './fields.ts';
import { lineCount, lineNumber, spot, turn } from './geometry.ts';
import { NET_DIMS, shade, SOLID_DIMS, squares } from './solids.ts';

const side = z.tuple([name, name]);
export const drawnShape = z.strictObject({
  kind: z.literal('shape'),
  sketch,
  /** Every named point, in proportions. */
  at: z.record(name, spotAt),
  parts: z
    .array(
      z.union([
        /** No name: "what is this shape called?" is a question too. */
        z.strictObject({
          points: z.array(spotAt).min(3).max(12),
          fill: z.enum(['none', 'shaded', 'cut']),
        }),
        z.strictObject({
          shape: z.enum(['circle', 'semicircle', 'quarter']),
          centre: spotAt,
          radius: size,
          turn: z.number().min(-360).max(360),
          fill: z.enum(['none', 'shaded', 'cut']),
        }),
      ]),
    )
    .min(1)
    .max(6),
  lines: z.array(z.strictObject({ from: name, to: name, dashed: z.boolean() })).max(8),
  lengths: z.array(z.strictObject({ of: side, text: written, arrows: z.boolean() })).max(12),
  heights: z.array(z.strictObject({ from: name, foot: spotAt, to: side, text: written })).max(3),
  angles: z
    .array(
      z.strictObject({
        at: z.tuple([name, name, name]),
        text: written.optional(),
        right: z.boolean(),
      }),
    )
    .max(10),
  equal: z.array(z.array(side).min(2).max(8)).max(3),
  parallel: z.array(z.array(side).min(2).max(3)).max(2),
  round: z
    .array(
      z.strictObject({
        part: z.number().int().min(0).max(5),
        show: z.enum(['radius', 'diameter']),
        text: written,
      }),
    )
    .max(3),
  /** The names printed on the figure. */
  names: z.array(name).max(80),
});

const drawnAngle = z.number().min(10).max(170);
export const drawnLines = z.strictObject({
  kind: z.literal('lines'),
  sketch,
  figure: z.discriminatedUnion('form', [
    z.strictObject({
      form: z.literal('parallel'),
      count: lineCount,
      angle: drawnAngle,
      turn,
      labels: z
        .array(z.strictObject({ line: lineNumber, spot, text: written }))
        .min(1)
        .max(12),
    }),
    z.strictObject({
      form: z.literal('cross'),
      angle: drawnAngle,
      turn,
      labels: z
        .array(z.strictObject({ spot, text: written }))
        .min(1)
        .max(4),
    }),
    z.strictObject({
      form: z.literal('point'),
      angles: z
        .array(z.strictObject({ size: z.number().positive().max(359), text: written }))
        .min(2)
        .max(6),
    }),
  ]),
});

const placeNo = z.number().int().min(0).max(5);
export const drawnBearings = z.strictObject({
  kind: z.literal('bearings'),
  sketch,
  places: z
    .array(z.strictObject({ name: label, at: spotAt }))
    .min(2)
    .max(6),
  legs: z
    .array(z.strictObject({ from: placeNo, to: placeNo, text: written.optional() }))
    .min(1)
    .max(5),
  north: z.array(placeNo).min(1).max(5),
  angles: z.array(z.strictObject({ at: placeNo, to: placeNo, text: written })).max(4),
  join: z.array(z.tuple([placeNo, placeNo])).max(3),
});

const cuboid = z.strictObject({
  form: z.literal('cuboid'),
  width: size,
  height: size,
  depth: size,
});
const prism = z.strictObject({
  form: z.literal('triangular_prism'),
  base: size,
  height: size,
  apex: part,
  length: size,
});
const cylinder = z.strictObject({ form: z.literal('cylinder'), radius: size, height: size });
const step = z.number().int().min(0).max(5);
export const drawnSolid = z.strictObject({
  kind: z.literal('solid'),
  sketch,
  solid: z.discriminatedUnion('form', [
    cuboid,
    prism,
    z.strictObject({
      form: z.literal('prism'),
      section: z.array(spotAt).min(3).max(10),
      length: size,
      sides: z
        .array(z.strictObject({ side: z.number().int().min(0).max(9), text: written }))
        .max(8),
    }),
    cylinder,
    z.strictObject({ form: z.literal('cone'), radius: size, height: size }),
    z.strictObject({ form: z.literal('sphere'), radius: size }),
    z.strictObject({ form: z.literal('square_pyramid'), base: size, height: size }),
    z.strictObject({ form: z.literal('triangular_pyramid'), base: size, height: size }),
    /**
     * Only the faces of cubes that can be seen, the farthest first: [side, column, row, layer],
     * rows from the back. A cube behind the others is not in the figure, so it cannot be counted.
     */
    z.strictObject({
      form: z.literal('cubes'),
      size: z.tuple([step.min(1), step.min(1)]),
      faces: z
        .array(z.tuple([z.enum(['top', 'front', 'right']), step, step, step]))
        .min(3)
        .max(120),
      paper: z.boolean(),
    }),
  ]),
  /** The texts of the measures written on it. */
  show: z.partialRecord(z.enum(SOLID_DIMS), written),
  shade,
});

export const drawnNet = z.strictObject({
  kind: z.literal('net'),
  sketch,
  net: z.discriminatedUnion('form', [
    cuboid,
    prism,
    z.strictObject({ form: z.literal('square_pyramid'), base: size, slant: size }),
    z.strictObject({ form: z.literal('triangular_pyramid'), base: size }),
    cylinder.extend({ across: size }),
    squares,
  ]),
  show: z.partialRecord(z.enum(NET_DIMS), written),
});
