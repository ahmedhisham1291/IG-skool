// Solids, their nets, and the plan and elevations of shapes made from cubes.
import { z } from 'zod';
import { bounded, n, pos, pt, scale, short, unit } from './fields.ts';

/** `true` writes the measure from the figure's own numbers; a text is a letter for an unknown. */
const dim = z.union([z.literal(true), short]);
/** Towers of cubes, seen from above: the first row is at the back. */
export const heights = z
  .array(z.array(z.number().int().min(0).max(5)).min(1).max(5))
  .min(1)
  .max(5)
  .refine((h) => h.every((r) => r.length === h[0]?.length) && h.flat().some((v) => v > 0), {
    message: 'Rows of the same length, with at least one cube',
  });
const prism = z.strictObject({
  form: z.literal('triangular_prism'),
  base: pos,
  height: pos,
  apex: n,
  length: pos,
});
const cuboid = z.strictObject({ form: z.literal('cuboid'), width: pos, height: pos, depth: pos });
const cylinder = z.strictObject({ form: z.literal('cylinder'), radius: pos, height: pos });

export const SOLID_DIMS = [
  'width',
  'height',
  'depth',
  'base',
  'length',
  'radius',
  'diameter',
  'slope',
  'slant',
] as const;
export const shade = z
  .enum(['none', 'section', 'plane_across', 'plane_along', 'plane_flat'])
  .default('none');
export const solid = z.strictObject({
  kind: z.literal('solid'),
  unit: unit.optional(),
  scale,
  solid: z.discriminatedUnion('form', [
    cuboid,
    prism,
    /** Any other prism, by its cross-section, anticlockwise. `sides` labels its sides: 0 runs from the first corner to the second. */
    z.strictObject({
      form: z.literal('prism'),
      section: z.array(pt).min(3).max(10),
      length: pos,
      sides: z
        .array(z.strictObject({ side: z.number().int().min(0).max(9), text: short.optional() }))
        .max(8)
        .default([]),
    }),
    cylinder,
    z.strictObject({ form: z.literal('cone'), radius: pos, height: pos }),
    z.strictObject({ form: z.literal('sphere'), radius: pos }),
    z.strictObject({ form: z.literal('square_pyramid'), base: pos, height: pos }),
    z.strictObject({ form: z.literal('triangular_pyramid'), base: pos, height: pos }),
    z.strictObject({ form: z.literal('cubes'), heights, paper: z.boolean().default(false) }),
  ]),
  show: z.partialRecord(z.enum(SOLID_DIMS), dim).default({}),
  shade,
});

export const NET_DIMS = [
  'width',
  'height',
  'depth',
  'base',
  'length',
  'slope',
  'slant',
  'radius',
  'across',
] as const;
/** Joined squares, `#` or a letter for a square and `.` for a gap: does this fold into a cube? */
export const squares = z.strictObject({
  form: z.literal('squares'),
  rows: z
    .array(bounded(6).regex(/^[#.A-F]{1,6}$/))
    .min(1)
    .max(6),
});
export const net = z.strictObject({
  kind: z.literal('net'),
  unit: unit.optional(),
  scale,
  net: z.discriminatedUnion('form', [
    cuboid,
    prism,
    z.strictObject({ form: z.literal('square_pyramid'), base: pos, slant: pos }),
    z.strictObject({ form: z.literal('triangular_pyramid'), base: pos }),
    cylinder,
    squares,
  ]),
  show: z.partialRecord(z.enum(NET_DIMS), dim).default({}),
});

export const VIEWS = ['plan', 'front', 'side'] as const;
export const views = z.strictObject({
  kind: z.literal('views'),
  heights,
  show: z.array(z.enum(VIEWS)).min(1).max(3),
  /** False hides the names, for "which view is this?". */
  names: z.boolean().default(true),
});
