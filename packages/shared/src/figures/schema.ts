// The vocabulary of question figures (ADR 0131): what a pack may write. Every object is strict and
// every list and number is bounded.
import { z } from 'zod';

const n = z.number().min(-1e6).max(1e6);
const pos = z.number().positive().max(1e6);
const count = z.number().min(0).max(1e6);
/** A drawn label: short plain text, never markup. */
const text = (max: number) => z.string().trim().min(1).max(max).regex(/^[^<>\\$&]*$/);
const label = text(40);
const short = text(16);
/** Table cells may hold inequality signs (`140 ≤ h < 150`); they are drawn as text, never parsed. */
const cell = z.string().trim().min(1).max(40).regex(/^[^\\$&]*$/);
const name = z.string().regex(/^[A-Z]['′]?$/);
const pt = z.tuple([n, n]);
const unit = z.enum(['mm', 'cm', 'm', 'km']);
/** An axis that starts above zero gets the books' zigzag, unless `zigzag` is false (a misleading chart). */
const axis = z.strictObject({ min: n, max: n, step: pos, label: label.optional(), zigzag: z.boolean().default(true) })
  .refine((a) => a.max > a.min && (a.max - a.min) / a.step <= 24, 'At most 24 steps on an axis')
  .refine((a) => Math.abs(Math.round((a.max - a.min) / a.step) - (a.max - a.min) / a.step) < 1e-6, 'The axis ends on a step');
const title = text(80).optional();
const names = z.array(name).max(12);
const scale = z.enum(['true', 'sketch']).default('true');

const style = z.enum(['line', 'mirror']).default('line');
const grid = z.strictObject({
  kind: z.literal('grid'), title, x: axis, y: axis,
  /** One unit is as long on both axes: shapes and transformations. */
  square: z.boolean().default(true),
  /** `hidden` is squared paper: no numbers. */
  axes: z.enum(['shown', 'hidden']).default('shown'),
  points: z.array(z.strictObject({ at: pt, name: label.optional(), mark: z.enum(['dot', 'cross']).default('dot') })).max(12).default([]),
  /** y = mx + c, or x = a; `mirror` is dashed. */
  lines: z.array(z.union([
    z.strictObject({ m: n, c: n, name: label.optional(), style }),
    z.strictObject({ x: n, name: label.optional(), style }),
  ])).max(4).default([]),
  /** y = ax² + bx + c. */
  curves: z.array(z.strictObject({ a: n, b: n, c: n, name: label.optional() })).max(2).default([]),
  /** Points joined in order: line segments, journeys, tanks. */
  paths: z.array(z.strictObject({ points: z.array(pt).min(2).max(16), name: label.optional(), ends: z.boolean().default(false) })).max(4).default([]),
  shapes: z.array(z.strictObject({ points: z.array(pt).min(3).max(10), name: label.optional(), style: z.enum(['object', 'image', 'outline']).default('object'), corners: names.optional() })).max(8).default([]),
});

const bars = z.strictObject({
  kind: z.literal('bars'), title, categories: z.array(short).min(2).max(12), category_label: label.optional(), y: axis,
  form: z.enum(['single', 'dual', 'compound']).default('single'), direction: z.enum(['up', 'across']).default('up'),
  series: z.array(z.strictObject({ name: label.optional(), values: z.array(count.nullable()).min(2).max(12) })).min(1).max(4),
});

const frequency = z.strictObject({
  kind: z.literal('frequency'), title, x: axis, y: axis,
  /** The class boundaries: one more than the frequencies. */
  edges: z.array(n).min(3).max(12),
  bars: z.array(count).max(11).optional(),
  /** Each point is drawn at the midpoint of its class. */
  polygons: z.array(z.strictObject({ name: label.optional(), values: z.array(count).max(11) })).max(2).default([]),
});

const line = z.strictObject({
  kind: z.literal('line'), title, times: z.array(short).min(3).max(16), time_label: label.optional(), y: axis,
  series: z.array(z.strictObject({ name: label.optional(), values: z.array(n).min(3).max(16) })).min(1).max(3),
});

const pie = z.strictObject({
  kind: z.literal('pie'), title, scale,
  sectors: z.array(z.strictObject({ name: label, value: pos, show: z.enum(['none', 'value', 'percent', 'angle']).default('none'), text: short.optional() })).min(2).max(6),
});

const scatter = z.strictObject({
  kind: z.literal('scatter'), title, x: axis, y: axis, points: z.array(pt).min(5).max(30),
  lines: z.array(z.strictObject({ from: pt, to: pt, name: label.optional() })).max(2).default([]),
});

const leaves = z.array(z.array(z.number().int().min(0).max(9)).max(12)).min(2).max(8);
const key = z.strictObject({ stem: z.number().int(), leaf: z.number().int(), means: label });
const stem = z.strictObject({
  kind: z.literal('stem'), title, stems: z.array(z.number().int().min(0).max(99)).min(2).max(8), right: leaves, left: leaves.optional(),
  right_name: label.optional(), left_name: label.optional(), key, left_key: key.optional(),
});

const table = z.strictObject({
  kind: z.literal('table'), title,
  /** A null cell is drawn empty. */
  rows: z.array(z.array(cell.nullable()).min(2).max(10)).min(1).max(10),
  heads: z.enum(['top', 'left', 'both', 'none']).default('top'),
});

const end = z.strictObject({ at: n, included: z.boolean() }).nullable();
const numberLine = z.strictObject({
  kind: z.literal('number_line'), axis, label_every: z.number().int().min(1).max(10).default(1),
  /** A null end runs off the line as an arrow. */
  ranges: z.array(z.strictObject({ from: end, to: end })).max(2).default([]),
  points: z.array(z.strictObject({ at: n, name: short.optional() })).max(6).default([]),
});

const place = { at: pt.optional(), turn: z.number().min(-360).max(360).optional(), names: names.optional(), fill: z.enum(['none', 'shaded', 'cut']).default('none') };
const ang = z.number().positive().max(359);
const part = z.discriminatedUnion('shape', [
  z.strictObject({ shape: z.literal('triangle'), ...place, given: z.union([
    z.strictObject({ sides: z.tuple([pos, pos, pos]) }),
    z.strictObject({ base: pos, left_angle: ang, right_angle: ang }),
    z.strictObject({ base: pos, left_angle: ang, left_side: pos }),
    z.strictObject({ base: pos, height: pos, apex: n }),
  ]) }),
  z.strictObject({ shape: z.literal('rectangle'), ...place, width: pos, height: pos }),
  z.strictObject({ shape: z.literal('parallelogram'), ...place, base: pos, height: pos, shift: n }),
  z.strictObject({ shape: z.literal('trapezium'), ...place, base: pos, top: pos, height: pos, shift: n }),
  z.strictObject({ shape: z.literal('kite'), ...place, width: pos, up: pos, down: pos }),
  z.strictObject({ shape: z.literal('regular'), ...place, sides: z.number().int().min(3).max(12), side: pos }),
  z.strictObject({ shape: z.literal('polygon'), ...place, points: z.array(pt).min(3).max(12) }),
  z.strictObject({ shape: z.literal('circle'), ...place, radius: pos }),
  z.strictObject({ shape: z.literal('semicircle'), ...place, radius: pos }),
  z.strictObject({ shape: z.literal('quarter'), ...place, radius: pos }),
]);
const pair = z.string().regex(/^[A-Z]['′]?[A-Z]['′]?$/);
const shape = z.strictObject({
  kind: z.literal('shape'), unit: unit.optional(), scale, parts: z.array(part).min(1).max(6),
  /** Extra named points: part of the way along a side (`ratio` over 1 makes the side longer), or on a circle at an angle. */
  points: z.array(z.union([
    z.strictObject({ name, on: pair, ratio: z.number().min(-2).max(3) }),
    z.strictObject({ name, circle: z.number().int().min(0).max(5), angle: z.number().min(0).max(360).nullable() }),
  ])).max(6).default([]),
  lines: z.array(z.strictObject({ from: name, to: name, dashed: z.boolean().default(false) })).max(8).default([]),
  /** Without `text` the length is measured from the drawing's own numbers and written with the unit. */
  lengths: z.array(z.strictObject({ of: pair, text: short.optional(), decimals: z.number().int().min(0).max(2).default(1), arrows: z.boolean().default(false) })).max(12).default([]),
  /** A perpendicular from a corner to a side, dashed, with its right-angle mark. */
  heights: z.array(z.strictObject({ from: name, to: pair, text: short.optional() })).max(3).default([]),
  /** `ABC` is the angle at B. Without `text` it is measured. */
  angles: z.array(z.strictObject({ at: z.string().regex(/^[A-Z]{3}$/), text: short.optional(), right: z.boolean().default(false) })).max(10).default([]),
  equal: z.array(z.array(pair).min(2).max(8)).max(3).default([]),
  parallel: z.array(z.array(pair).min(2).max(3)).max(2).default([]),
  round: z.array(z.strictObject({ part: z.number().int().min(0).max(5), show: z.enum(['radius', 'diameter']), text: short.optional() })).max(3).default([]),
  names_shown: z.boolean().default(false),
});

const spot = z.enum(['above_right', 'above_left', 'below_left', 'below_right']);
const turn = z.number().min(-60).max(90).default(0);
const lines = z.strictObject({
  kind: z.literal('lines'), scale,
  figure: z.discriminatedUnion('form', [
    z.strictObject({ form: z.literal('parallel'), count: z.number().int().min(2).max(3).default(2), angle: z.number().min(25).max(155), turn,
      labels: z.array(z.strictObject({ line: z.number().int().min(1).max(3), spot, text: short.optional() })).min(1).max(12) }),
    z.strictObject({ form: z.literal('cross'), angle: z.number().min(20).max(160), turn, labels: z.array(z.strictObject({ spot, text: short.optional() })).min(1).max(4) }),
    /** Angles side by side on a straight line (180°) or around a point (360°). */
    z.strictObject({ form: z.literal('point'), angles: z.array(z.strictObject({ size: ang, text: short.optional() })).min(2).max(6) }),
  ]),
});

const bearings = z.strictObject({
  kind: z.literal('bearings'), scale, unit: unit.optional(), start: label,
  legs: z.array(z.strictObject({ from: label, to: label, bearing: z.number().min(0).lt(360), distance: pos, show_distance: z.boolean().default(false) })).min(1).max(5),
  north: z.array(label).min(1).max(5),
  angles: z.array(z.strictObject({ at: label, to: label, text: short.optional() })).max(4).default([]),
  join: z.array(z.tuple([label, label])).max(3).default([]),
});

const dim = z.union([z.literal(true), short]);
const heights = z.array(z.array(z.number().int().min(0).max(5)).min(1).max(5)).min(1).max(5);
const prism = z.strictObject({ form: z.literal('triangular_prism'), base: pos, height: pos, apex: n, length: pos });
const solid = z.strictObject({
  kind: z.literal('solid'), unit: unit.optional(),
  solid: z.discriminatedUnion('form', [
    z.strictObject({ form: z.literal('cuboid'), width: pos, height: pos, depth: pos }),
    prism,
    /** Any other prism, by its cross-section; `sides` labels sides of it (0 is from the first corner to the second). */
    z.strictObject({ form: z.literal('prism'), section: z.array(pt).min(3).max(10), length: pos, sides: z.array(z.strictObject({ side: z.number().int().min(0).max(9), text: short.optional() })).max(8).default([]) }),
    z.strictObject({ form: z.literal('cylinder'), radius: pos, height: pos }),
    z.strictObject({ form: z.literal('cone'), radius: pos, height: pos }),
    z.strictObject({ form: z.literal('sphere'), radius: pos }),
    z.strictObject({ form: z.literal('square_pyramid'), base: pos, height: pos }),
    z.strictObject({ form: z.literal('triangular_pyramid'), base: pos, height: pos }),
    /** Towers of cubes on dotty paper, seen from above: the first row is at the back. */
    z.strictObject({ form: z.literal('cubes'), heights, paper: z.boolean().default(false) }),
  ]),
  show: z.partialRecord(z.enum(['width', 'height', 'depth', 'base', 'length', 'radius', 'diameter', 'slope', 'slant']), dim).default({}),
  shade: z.enum(['none', 'section', 'plane_across', 'plane_along', 'plane_flat']).default('none'),
});

const net = z.strictObject({
  kind: z.literal('net'), unit: unit.optional(),
  net: z.discriminatedUnion('form', [
    z.strictObject({ form: z.literal('cuboid'), width: pos, height: pos, depth: pos }),
    prism,
    z.strictObject({ form: z.literal('square_pyramid'), base: pos, slant: pos }),
    z.strictObject({ form: z.literal('triangular_pyramid'), base: pos }),
    z.strictObject({ form: z.literal('cylinder'), radius: pos, height: pos }),
    /** Joined squares, `#` or a letter for a square and `.` for a gap: does this fold into a cube? */
    z.strictObject({ form: z.literal('squares'), rows: z.array(z.string().regex(/^[#.A-F]{1,6}$/)).min(1).max(6) }),
  ]),
  show: z.partialRecord(z.enum(['width', 'height', 'depth', 'base', 'length', 'slope', 'slant', 'radius', 'across']), dim).default({}),
});

const views = z.strictObject({
  kind: z.literal('views'), heights, show: z.array(z.enum(['plan', 'front', 'side'])).min(1).max(3),
  /** False hides the names, for "which view is this?". */
  names: z.boolean().default(true),
});

const outcome = { text: short.nullable(), chance: short.nullable().optional() };
const tree = z.strictObject({
  kind: z.literal('tree'),
  tree: z.discriminatedUnion('form', [
    /** `of` is the way down from the top (`L`, `RL`); null is an empty circle. Primes are ringed. */
    z.strictObject({ form: z.literal('factor'), root: z.number().int().min(4).max(9999), splits: z.array(z.strictObject({ of: z.string().regex(/^[LR]{0,4}$/), into: z.tuple([z.number().int().min(2).nullable(), z.number().int().min(2).nullable()]) })).min(1).max(7) }),
    /** A null text or chance is drawn as dots to fill in. */
    z.strictObject({ form: z.literal('outcomes'), heads: z.array(label).min(1).max(2).optional(), branches: z.array(z.strictObject({ ...outcome, next: z.array(z.strictObject(outcome)).max(3).default([]) })).min(2).max(3) }),
  ]),
});

const machine = z.strictObject({
  kind: z.literal('machine'),
  machine: z.discriminatedUnion('form', [
    /** A null step is an empty box. `reverse` runs right to left, for the inverse. */
    z.strictObject({ form: z.literal('steps'), input: label, steps: z.array(short.nullable()).min(1).max(3), output: label, reverse: z.boolean().default(false) }),
    /** An arrow from each input to its output, y = ax² + mx + c. */
    z.strictObject({ form: z.literal('mapping'), from: n, to: n, a: n.default(0), m: n, c: n, arrows: z.array(n).min(1).max(8) }),
  ]),
});

const spinner = z.strictObject({
  kind: z.literal('spinner'),
  /** `share` is the sector's size next to the others; 1 for all makes them equal. */
  sectors: z.array(z.strictObject({ name: short, share: pos.default(1) })).min(2).max(12), pointer: z.number().int().min(0).max(11).default(0),
});

const bricks = z.strictObject({
  kind: z.literal('bricks'),
  /** Top row first, each row one brick longer. Each brick is the two below it, added or multiplied. */
  rule: z.enum(['add', 'multiply']), rows: z.array(z.array(short.nullable()).min(1).max(5)).min(2).max(5),
}).refine((b) => b.rows.every((r, i) => r.length === i + 1), 'Row k holds k bricks');

const strips = z.strictObject({
  kind: z.literal('strips'),
  /** `share` is a part's length next to every other part of every strip. */
  strips: z.array(z.strictObject({ name: label.optional(), parts: z.array(z.strictObject({ share: pos, text: short.optional(), fill: z.enum(['none', 'shaded', 'second']).default('none') })).min(1).max(12) })).min(1).max(4),
});

const pattern = z.strictObject({
  kind: z.literal('pattern'), first: z.number().int().min(1).max(99).default(1),
  pattern: z.discriminatedUnion('form', [
    /** Rows of tiles: `a` and `b` are the two colours, `c` is white and `.` is a gap. */
    z.strictObject({ form: z.literal('tiles'), shape: z.enum(['square', 'circle']).default('square'), patterns: z.array(z.array(z.string().regex(/^[abc.]{1,12}$/)).min(1).max(8)).min(1).max(4) }),
    /** Matchsticks: how many joined triangles, squares or hexagons each pattern has. */
    z.strictObject({ form: z.literal('sticks'), sides: z.union([z.literal(3), z.literal(4), z.literal(6)]), counts: z.array(z.number().int().min(1).max(8)).min(1).max(4) }),
  ]),
});

const at2 = z.tuple([z.number().int().min(0).max(7), z.number().int().min(0).max(7)]);
const outcomes = z.strictObject({
  kind: z.literal('outcomes'), across: z.array(short).min(2).max(8), up: z.array(short).min(2).max(8), across_label: label.optional(), up_label: label.optional(),
  /** `sum` and `product` are worked out by the drawing. */
  show: z.enum(['cross', 'pair', 'sum', 'product']).default('cross'),
  /** A loop round outcomes, from one to another; `slant` follows a slanting run instead of a block. */
  loops: z.array(z.strictObject({ from: at2, to: at2, slant: z.boolean().default(false) })).max(4).default([]),
}).refine((o) => o.show === 'cross' || o.show === 'pair' || [...o.across, ...o.up].every((t) => Number.isFinite(Number(t))), 'A sum or a product needs numbers');

const family = z.strictObject({
  kind: z.literal('family'), /** A null keeps a place empty, so that a link can pass. */
  rows: z.array(z.array(label.nullable()).min(1).max(3)).min(2).max(5),
  links: z.array(z.strictObject({ from: label, to: label, text: short.optional() })).min(1).max(12),
}).refine((f) => f.links.every((l) => f.rows.flat().includes(l.from) && f.rows.flat().includes(l.to)), 'A link joins two names of the rows');

const venn = z.strictObject({
  kind: z.literal('venn'),
  /** From the outside in: each set lies inside the one before it. */
  sets: z.array(z.strictObject({ name: label, items: z.array(short).max(8).default([]) })).min(2).max(4),
});

export const singleFigureSchema = z.discriminatedUnion('kind', [
  grid, bars, frequency, line, pie, scatter, stem, table, numberLine, shape, lines, bearings, solid, net, views, tree, machine, spinner, bricks, strips, pattern, outcomes, family, venn,
]);
/** One figure, or 2 to 4 panels ("which graph?", two pie charts to compare). */
export const figureSchema = z.union([
  singleFigureSchema,
  z.strictObject({ panels: z.array(z.strictObject({ label, figure: singleFigureSchema })).min(2).max(4), columns: z.union([z.literal(1), z.literal(2)]).default(2) }),
]);
export type Single = z.output<typeof singleFigureSchema>;
export type Figure = z.output<typeof figureSchema>;
export type FigureOf<K extends Single['kind']> = Extract<Single, { kind: K }>;
