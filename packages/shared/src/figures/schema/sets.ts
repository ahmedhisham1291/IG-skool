// The kinds made of boxes, circles and names: tables, trees, machines, spinners, bricks, strips,
// patterns, outcomes, families and nested sets.
import { z } from 'zod';
import { bounded, cell, label, n, pos, short, title } from './fields.ts';

const leaves = z
  .array(z.array(z.number().int().min(0).max(9)).max(12))
  .min(2)
  .max(8);
const key = z.strictObject({
  stem: z.number().int().min(0).max(99),
  leaf: z.number().int().min(0).max(9),
  means: label,
});
export const stem = z
  .strictObject({
    kind: z.literal('stem'),
    title,
    stems: z.array(z.number().int().min(0).max(99)).min(2).max(8),
    right: leaves,
    left: leaves.optional(),
    right_name: label.optional(),
    left_name: label.optional(),
    key,
    left_key: key.optional(),
  })
  .refine((s) => [s.right, s.left ?? s.right].every((l) => l.length === s.stems.length), {
    message: 'One row of leaves for each stem',
  });

export const table = z
  .strictObject({
    kind: z.literal('table'),
    title,
    /** A null cell is drawn empty. */
    rows: z.array(z.array(cell.nullable()).min(2).max(10)).min(1).max(10),
    heads: z.enum(['top', 'left', 'both', 'none']).default('top'),
  })
  .refine((t) => t.rows.every((r) => r.length === t.rows[0]?.length), {
    message: 'Every row has the same number of cells',
  });

const outcome = { text: short.nullable(), chance: short.nullable().optional() };
const factor = z.number().int().min(2).max(9999).nullable();
interface Split {
  of: string;
}
/** Each split hangs on a branch that is there and not split yet. */
const hangs = (splits: readonly Split[]) => {
  const ends = new Set(['']);
  return splits.every((s) => {
    const there = ends.delete(s.of);
    ends.add(`${s.of}L`).add(`${s.of}R`);
    return there;
  });
};
export const tree = z.strictObject({
  kind: z.literal('tree'),
  tree: z.discriminatedUnion('form', [
    /** `of` is the way down from the top (`L`, `RL`); null is an empty circle. Primes are ringed. */
    z
      .strictObject({
        form: z.literal('factor'),
        root: z.number().int().min(4).max(9999),
        splits: z
          .array(
            z.strictObject({
              of: bounded(4).regex(/^[LR]{0,4}$/),
              into: z.tuple([factor, factor]),
            }),
          )
          .min(1)
          .max(7),
      })
      .refine((t) => hangs(t.splits), { message: 'A split hangs on a branch listed before it' }),
    /** A null text or chance is drawn as dots to fill in. */
    z.strictObject({
      form: z.literal('outcomes'),
      heads: z.array(label).min(1).max(2).optional(),
      branches: z
        .array(
          z.strictObject({ ...outcome, next: z.array(z.strictObject(outcome)).max(3).default([]) }),
        )
        .min(2)
        .max(3),
    }),
  ]),
});

export const LONGEST_MAPPING = 24;
export const steps = z.strictObject({
  form: z.literal('steps'),
  input: label,
  /** A null step is an empty box. */
  steps: z.array(short.nullable()).min(1).max(3),
  output: label,
  /** Runs right to left, for the inverse. */
  reverse: z.boolean().default(false),
});
const whole = z.number().int().min(-1000).max(1000);
export const mappingEnds = { form: z.literal('mapping'), from: whole, to: whole };
interface Ends {
  from: number;
  to: number;
}
/** The number lines of a mapping are short, and hold every number an arrow joins. */
export const mappingHolds = (m: Ends, numbers: readonly number[]) =>
  m.to > m.from &&
  m.to - m.from <= LONGEST_MAPPING &&
  numbers.every((v) => v >= m.from && v <= m.to);
export const MAPPING_OUTSIDE = {
  message: 'A mapping is at most 24 long, and holds each input and output',
};
export const machine = z.strictObject({
  kind: z.literal('machine'),
  machine: z.discriminatedUnion('form', [
    steps,
    /** An arrow from each input to its output, y = ax² + mx + c. */
    z
      .strictObject({
        ...mappingEnds,
        a: n.default(0),
        m: n,
        c: n,
        arrows: z.array(n).min(1).max(8),
      })
      .refine(
        (m) =>
          mappingHolds(
            m,
            m.arrows.flatMap((v) => [v, m.a * v * v + m.m * v + m.c]),
          ),
        MAPPING_OUTSIDE,
      ),
  ]),
});

export const spinner = z
  .strictObject({
    kind: z.literal('spinner'),
    /** `share` is the sector's size next to the others; 1 for all makes them equal. */
    sectors: z
      .array(z.strictObject({ name: short, share: pos.default(1) }))
      .min(2)
      .max(12),
    pointer: z.number().int().min(0).max(11).default(0),
  })
  .refine((s) => s.pointer < s.sectors.length, { message: 'The pointer is on a sector' });

export const brickRows = z
  .array(z.array(short.nullable()).min(1).max(5))
  .min(2)
  .max(5)
  .refine((rows) => rows.every((r, i) => r.length === i + 1), { message: 'Row k holds k bricks' });
export const bricks = z.strictObject({
  kind: z.literal('bricks'),
  /** Top row first, each row one brick longer. Each brick is the two below it, added or multiplied. */
  rule: z.enum(['add', 'multiply']),
  rows: brickRows,
});

export const strips = z.strictObject({
  kind: z.literal('strips'),
  /** `share` is a part's length next to every other part of every strip. */
  strips: z
    .array(
      z.strictObject({
        name: label.optional(),
        parts: z
          .array(
            z.strictObject({
              share: pos,
              text: short.optional(),
              fill: z.enum(['none', 'shaded', 'second']).default('none'),
            }),
          )
          .min(1)
          .max(12),
      }),
    )
    .min(1)
    .max(4),
});

export const pattern = z.strictObject({
  kind: z.literal('pattern'),
  first: z.number().int().min(1).max(99).default(1),
  pattern: z.discriminatedUnion('form', [
    /** Rows of tiles: `a` and `b` are the two colours, `c` is white and `.` is a gap. */
    z.strictObject({
      form: z.literal('tiles'),
      shape: z.enum(['square', 'circle']).default('square'),
      patterns: z
        .array(
          z
            .array(bounded(12).regex(/^[abc.]{1,12}$/))
            .min(1)
            .max(8),
        )
        .min(1)
        .max(4),
    }),
    /** Matchsticks: how many joined triangles, squares or hexagons each pattern has. */
    z.strictObject({
      form: z.literal('sticks'),
      sides: z.union([z.literal(3), z.literal(4), z.literal(6)]),
      counts: z.array(z.number().int().min(1).max(8)).min(1).max(4),
    }),
  ]),
});

const place = z.tuple([z.number().int().min(0).max(7), z.number().int().min(0).max(7)]);
export const outcomes = z
  .strictObject({
    kind: z.literal('outcomes'),
    across: z.array(short).min(2).max(8),
    up: z.array(short).min(2).max(8),
    across_label: label.optional(),
    up_label: label.optional(),
    /** `sum` and `product` are worked out by the drawing. */
    show: z.enum(['cross', 'pair', 'sum', 'product']).default('cross'),
    /** A loop round outcomes, from one to another; `slant` follows a slanting run instead of a block. */
    loops: z
      .array(z.strictObject({ from: place, to: place, slant: z.boolean().default(false) }))
      .max(4)
      .default([]),
  })
  .refine(
    (o) =>
      o.show === 'cross' ||
      o.show === 'pair' ||
      [...o.across, ...o.up].every((t) => Number.isFinite(Number(t))),
    { message: 'A sum or a product needs numbers' },
  )
  .refine(
    (o) =>
      o.loops.every((l) =>
        [l.from, l.to].every(([i, j]) => i < o.across.length && j < o.up.length),
      ),
    { message: 'A loop goes round outcomes of the diagram' },
  );

export const family = z
  .strictObject({
    kind: z.literal('family'),
    /** A null keeps a place empty, so that a link can pass. */
    rows: z.array(z.array(label.nullable()).min(1).max(3)).min(2).max(5),
    links: z
      .array(z.strictObject({ from: label, to: label, text: short.optional() }))
      .min(1)
      .max(12),
  })
  .refine(
    (f) => {
      const row = (name: string) => f.rows.findIndex((r) => r.includes(name));
      return f.links.every((l) => row(l.from) >= 0 && row(l.from) < row(l.to));
    },
    { message: 'A link joins a name to one in a lower row' },
  );

export const venn = z.strictObject({
  kind: z.literal('venn'),
  /** From the outside in: each set lies inside the one before it. */
  sets: z
    .array(z.strictObject({ name: label, items: z.array(short).max(8).default([]) }))
    .min(2)
    .max(4),
});
