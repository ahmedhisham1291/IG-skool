// The kinds drawn on axes: the coordinate grid, charts and the number line.
import { z } from 'zod';
import {
  axis,
  count,
  label,
  n,
  names,
  OUTSIDE,
  pos,
  pt,
  scale,
  short,
  title,
  within,
} from './fields.ts';

export const lineStyle = z.enum(['line', 'mirror']).default('line');
const point = z.strictObject({
  at: pt,
  name: label.optional(),
  mark: z.enum(['dot', 'cross']).default('dot'),
});
/** Points joined in order: line segments, journeys, tanks. `ends` puts a dot at each point. */
const path = z.strictObject({
  points: z.array(pt).min(2).max(16),
  name: label.optional(),
  ends: z.boolean().default(false),
});
const gridShape = z.strictObject({
  points: z.array(pt).min(3).max(10),
  name: label.optional(),
  style: z.enum(['object', 'image', 'outline']).default('object'),
  corners: names.optional(),
});

/** What the grid's author form and drawn form share. */
export const gridCommon = {
  kind: z.literal('grid'),
  title,
  x: axis,
  y: axis,
  /** One unit is as long on both axes: shapes and transformations. */
  square: z.boolean().default(true),
  /** `hidden` is squared paper: no numbers. */
  axes: z.enum(['shown', 'hidden']).default('shown'),
  points: z.array(point).max(12).default([]),
  paths: z.array(path).max(4).default([]),
  shapes: z.array(gridShape).max(8).default([]),
};
type P = readonly [number, number];
interface OnGrid {
  x: z.output<typeof axis>;
  y: z.output<typeof axis>;
  points: { at: P }[];
  paths: { points: P[] }[];
  shapes: { points: P[] }[];
}
export const gridHolds = (g: OnGrid) =>
  [...g.points.map((p) => p.at), ...[...g.paths, ...g.shapes].flatMap((p) => p.points)].every(
    (p) => within(g.x, p[0]) && within(g.y, p[1]),
  );

export const grid = z
  .strictObject({
    ...gridCommon,
    /** y = mx + c, or x = a; `mirror` is dashed. */
    lines: z
      .array(
        z.union([
          z.strictObject({ m: n, c: n, name: label.optional(), style: lineStyle }),
          z.strictObject({ x: n, name: label.optional(), style: lineStyle }),
        ]),
      )
      .max(4)
      .default([]),
    /** y = ax² + bx + c. */
    curves: z
      .array(z.strictObject({ a: n, b: n, c: n, name: label.optional() }))
      .max(2)
      .default([]),
  })
  .refine(gridHolds, OUTSIDE);

export const bars = z
  .strictObject({
    kind: z.literal('bars'),
    title,
    categories: z.array(short).min(2).max(12),
    category_label: label.optional(),
    y: axis,
    form: z.enum(['single', 'dual', 'compound']).default('single'),
    direction: z.enum(['up', 'across']).default('up'),
    /** A null value is a bar left out. */
    series: z
      .array(
        z.strictObject({
          name: label.optional(),
          values: z.array(count.nullable()).min(2).max(12),
        }),
      )
      .min(1)
      .max(4),
  })
  .refine((b) => b.series.every((s) => s.values.length === b.categories.length), {
    message: 'Each series has one value for each category',
  })
  .refine((b) => (b.form === 'single' ? b.series.length === 1 : b.series.every((s) => s.name)), {
    message: 'A single chart has one series; the series of other charts have names',
  })
  .refine((b) => {
    if (b.form !== 'compound')
      return b.series.every((s) => s.values.every((v) => v === null || within(b.y, v)));
    return b.categories.every((_, i) =>
      within(
        b.y,
        b.series.reduce((t, s) => t + (s.values[i] ?? 0), 0),
      ),
    );
  }, OUTSIDE);

export const frequency = z
  .strictObject({
    kind: z.literal('frequency'),
    title,
    x: axis,
    y: axis,
    /** The class boundaries: one more than the frequencies. */
    edges: z.array(n).min(3).max(12),
    bars: z.array(count).max(11).optional(),
    /** Each point is drawn at the midpoint of its class. */
    polygons: z
      .array(z.strictObject({ name: label.optional(), values: z.array(count).max(11) }))
      .max(2)
      .default([]),
  })
  .refine(
    (f) =>
      (f.bars !== undefined || f.polygons.length > 0) &&
      [f.bars ?? f.polygons[0]?.values ?? [], ...f.polygons.map((p) => p.values)].every(
        (v) => v.length === f.edges.length - 1,
      ) &&
      f.edges.every((e, i) => i === 0 || e > (f.edges[i - 1] ?? 0)),
    { message: 'Boundaries that rise, and one frequency for each class' },
  )
  .refine(
    (f) =>
      f.edges.every((e) => within(f.x, e)) &&
      [...(f.bars ?? []), ...f.polygons.flatMap((p) => p.values)].every((v) => within(f.y, v)),
    OUTSIDE,
  );

export const line = z
  .strictObject({
    kind: z.literal('line'),
    title,
    times: z.array(short).min(3).max(16),
    time_label: label.optional(),
    y: axis,
    series: z
      .array(z.strictObject({ name: label.optional(), values: z.array(n).min(3).max(16) }))
      .min(1)
      .max(3),
  })
  .refine((l) => l.series.every((s) => s.values.length === l.times.length), {
    message: 'Each series has one value for each time',
  })
  .refine((l) => l.series.every((s) => s.values.every((v) => within(l.y, v))), OUTSIDE);

export const pie = z.strictObject({
  kind: z.literal('pie'),
  title,
  scale,
  sectors: z
    .array(
      z.strictObject({
        name: label,
        value: pos,
        show: z.enum(['none', 'value', 'percent', 'angle']).default('none'),
        /** A letter for an unknown angle. */
        text: short.optional(),
      }),
    )
    .min(2)
    .max(6),
});

export const scatter = z
  .strictObject({
    kind: z.literal('scatter'),
    title,
    x: axis,
    y: axis,
    points: z.array(pt).min(5).max(30),
    lines: z
      .array(z.strictObject({ from: pt, to: pt, name: label.optional() }))
      .max(2)
      .default([]),
  })
  .refine(
    (s) =>
      [...s.points, ...s.lines.flatMap((l) => [l.from, l.to])].every(
        (p) => within(s.x, p[0]) && within(s.y, p[1]),
      ),
    OUTSIDE,
  );

const end = z.strictObject({ at: n, included: z.boolean() }).nullable();
export const numberLine = z
  .strictObject({
    kind: z.literal('number_line'),
    axis,
    label_every: z.number().int().min(1).max(10).default(1),
    /** A null end runs off the line as an arrow. */
    ranges: z
      .array(z.strictObject({ from: end, to: end }))
      .max(2)
      .default([]),
    points: z
      .array(z.strictObject({ at: n, name: short.optional() }))
      .max(6)
      .default([]),
  })
  .refine(
    (l) =>
      [...l.points.map((p) => p.at), ...l.ranges.flatMap((r) => [r.from?.at, r.to?.at])].every(
        (v) => v === undefined || within(l.axis, v),
      ),
    OUTSIDE,
  );
