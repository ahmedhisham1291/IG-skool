// The checks of trees, machines, chance, bricks, strips, patterns, families and sets.
import type { FigureOf, Single } from '../schema/index.ts';
import type { Fact, MeasureOf } from './schema.ts';
import { holds, need, only, readNumber, refuse, sum, type Worked } from './worked.ts';

export function factorGap(f: Single): Worked {
  const t = only(f, 'tree').tree;
  if (t.form !== 'factor') return refuse('this is not a factor tree');
  const nodes = new Map<string, number | null>([['', t.root]]);
  for (const s of t.splits) nodes.set(`${s.of}L`, s.into[0]).set(`${s.of}R`, s.into[1]);
  const gaps: number[] = [];
  for (const s of t.splits) {
    const [whole, a, b] = [nodes.get(s.of), ...s.into];
    if (typeof whole !== 'number') return refuse('an empty circle splits again');
    if (a !== null && b !== null) {
      if (a * b !== whole) refuse(`${a} × ${b} is not ${whole}`);
      continue;
    }
    const known = a ?? b;
    if (known === null || known === undefined || whole % known !== 0)
      return refuse('the empty circle cannot be worked out');
    gaps.push(whole / known);
  }
  return gaps.length === 1 ? { number: gaps[0] ?? 0 } : refuse('there is not one empty circle');
}

type Branches = Extract<FigureOf<'tree'>['tree'], { form: 'outcomes' }>['branches'];
function branches(f: Single): Branches {
  const t = only(f, 'tree').tree;
  return t.form === 'outcomes' ? t.branches : refuse('this is not a tree of outcomes');
}
export function outcomeShare(f: Single, c: MeasureOf<'outcome_share'>): Worked {
  if (f.kind === 'outcomes') {
    const [a, b] = [f.across, f.up].map((names) => names.filter((n) => c.of.includes(n)).length);
    return {
      number: ((a || f.across.length) * (b || f.up.length)) / (f.across.length * f.up.length),
    };
  }
  const all = branches(f).flatMap((b) =>
    b.next.length > 0 ? b.next.map((n) => [b.text, n.text]) : [[b.text]],
  );
  const hits = all.filter((path) => c.of.every((t, i) => path[i] === t));
  if (hits.length === 0) refuse('no outcome has these names');
  return { number: hits.length / all.length };
}
export function pathProbability(f: Single, c: MeasureOf<'path_probability'>): Worked {
  const chance = (b: { chance?: string | null | undefined }) => readNumber(b.chance ?? '');
  for (const group of [branches(f), ...branches(f).map((b) => b.next)]) {
    const known = group.map(chance);
    if (group.length > 0 && known.every((v) => !Number.isNaN(v)) && Math.abs(sum(known) - 1) > 1e-9)
      refuse('the chances of one group do not add up to 1');
  }
  const start = c.of[0] ?? '';
  const branch = branches(f).find((b) => b.text === start);
  const first = need(branch, start);
  const second =
    c.of[1] === undefined
      ? null
      : need(
          first.next.find((b) => b.text === c.of[1]),
          c.of[1],
        );
  const p = chance(first) * (second ? chance(second) : 1);
  return Number.isNaN(p) ? refuse('a chance on this path is not written') : { number: p };
}

function step(text: string | null, v: number): number {
  const written = (text ?? '').trim();
  const sign = written.charAt(0);
  const by = readNumber(written.slice(1));
  if (!'+×x*÷/-−–'.includes(sign) || Number.isNaN(by))
    return refuse('a step of the machine cannot be read');
  if (sign === '+') return v + by;
  if ('×x*'.includes(sign)) return v * by;
  return '÷/'.includes(sign) ? v / by : v - by;
}
export function output(f: Single, c: MeasureOf<'output'>): Worked {
  const m = only(f, 'machine').machine;
  if (m.form === 'mapping') return { number: m.a * c.input ** 2 + m.m * c.input + m.c };
  return { number: m.steps.reduce<number>((v, s) => step(s, v), c.input) };
}
/** `y = 2x + 1`, as an option writes it. */
function rule({ a, m, c }: { a: number; m: number; c: number }): string {
  const term = (k: number, x: string) =>
    k === 0 ? '' : `${k > 0 ? '+' : '-'}${Math.abs(k) === 1 && x ? '' : Math.abs(k)}${x}`;
  return `y=${`${term(a, 'x^2')}${term(m, 'x')}${term(c, '')}`.replace(/^\+/, '') || '0'}`;
}
export function mapping(f: Single, c: Extract<Fact, { function: unknown }>): Worked {
  const m = only(f, 'machine').machine;
  if (m.form === 'steps') return refuse('this check is for a mapping');
  const w = c.function;
  if (m.a !== w.a || m.m !== w.m || m.c !== w.c) refuse('the function differs');
  if (new Set(m.arrows).size < (m.a === 0 ? 2 : 3)) refuse('too few arrows to tell the function');
  return { text: rule(w) };
}

export function sectorShare(f: Single, c: MeasureOf<'share_of_sectors'>): Worked {
  const { sectors } = only(f, 'spinner');
  for (const n of c.names)
    need(
      sectors.find((s) => s.name === n),
      n,
    );
  const hit = sum(sectors.filter((s) => c.names.includes(s.name)).map((s) => s.share));
  return { number: (hit / sum(sectors.map((s) => s.share))) * (c.times ?? 1) };
}
export function pairsWithSum(figures: Single[], c: MeasureOf<'pairs_with_sum'>): Worked {
  const [a, b] = figures.map((f) => only(f, 'spinner').sectors.map((s) => readNumber(s.name)));
  if (!a || !b || figures.length !== 2) return refuse('two spinners are needed');
  return { number: a.flatMap((x) => b.filter((y) => x + y === c.value)).length };
}

/** Fills the bricks from the ones beside them, as often as it takes. */
export function brick(f: Single, c: MeasureOf<'brick'>): Worked {
  const b = only(f, 'bricks');
  const add = b.rule === 'add';
  const v = b.rows.map((r) => r.map((t) => (t === null ? null : readNumber(t))));
  for (let i = 0; i < 15; i++)
    v.forEach((r, row) =>
      r.forEach((top, k) => {
        const under = v[row + 1];
        if (!under) return;
        const [l, q] = [under[k] ?? null, under[k + 1] ?? null];
        if (top === null) {
          if (l !== null && q !== null) r[k] = add ? l + q : l * q;
          return;
        }
        if (l === null && q !== null) under[k] = add ? top - q : top / q;
        else if (q === null && l !== null) under[k + 1] = add ? top - l : top / l;
        else if (l !== null && q !== null && Math.abs((add ? l + q : l * q) - top) > 1e-9)
          refuse('the bricks disagree');
      }),
    );
  return { number: need(v[c.row]?.[c.column], 'a brick that can be worked out') };
}

const shareOf = (f: Single, name: string) =>
  sum(
    need(
      only(f, 'strips').strips.find((s) => s.name === name),
      name,
    ).parts.map((p) => p.share),
  );
export const stripValue = (f: Single, c: MeasureOf<'strip_value'>): Worked => ({
  number: (c.when.is / shareOf(f, c.when.of)) * shareOf(f, c.of),
});
export const stripRatio = (f: Single, c: MeasureOf<'strip_ratio'>): Worked => ({
  number: shareOf(f, c.of) / shareOf(f, c.to),
});
export function shadedShare(f: Single): Worked {
  const { parts } = need(only(f, 'strips').strips[0], 'a strip');
  return {
    number:
      sum(parts.filter((p) => p.fill !== 'none').map((p) => p.share)) /
      sum(parts.map((p) => p.share)),
  };
}

/** How many tiles or matchsticks each pattern has. */
function sizes(f: Single): number[] {
  const p = only(f, 'pattern').pattern;
  if (p.form === 'tiles') return p.patterns.map((rows) => rows.join('').replaceAll('.', '').length);
  return p.counts.map((n) => p.sides * n - (n - 1));
}
/** The rule times × position + plus, when every pattern follows it. */
function linear(f: Single): { times: number; plus: number } {
  const v = sizes(f);
  const times = (v[1] ?? 0) - (v[0] ?? 0);
  if (v.length < 3 || v.some((x, i) => x !== (v[0] ?? 0) + i * times))
    refuse('the patterns do not grow by the same number');
  return { times, plus: (v[0] ?? 0) - times * only(f, 'pattern').first };
}
export function patternTerm(f: Single, c: MeasureOf<'pattern_term'>): Worked {
  const r = linear(f);
  return { number: r.times * c.at + r.plus };
}
export const patternStep = (f: Single): Worked => ({ number: linear(f).times });
export function patternRule(f: Single, c: Extract<Fact, { pattern_rule: unknown }>): Worked {
  const r = linear(f);
  if (r.times !== c.pattern_rule.times || r.plus !== c.pattern_rule.plus)
    refuse(`the rule is ${r.times} × position + ${r.plus}`);
  return { numbers: r.plus === 0 ? [r.times] : [r.times, r.plus], ordered: true };
}

export function outcomes(f: Single, c: MeasureOf<'outcomes_over' | 'outcomes_equal'>): Worked {
  const o = only(f, 'outcomes');
  if (o.show !== 'sum' && o.show !== 'product') return refuse('the outcomes are not numbers');
  const all = o.across.flatMap((a) =>
    o.up.map((b) => (o.show === 'sum' ? Number(a) + Number(b) : Number(a) * Number(b))),
  );
  return {
    number: all.filter((v) => (c.measure === 'outcomes_over' ? v > c.value : v === c.value)).length,
  };
}
export function loopShare(f: Single): Worked {
  const o = only(f, 'outcomes');
  const inside = new Set(
    o.loops.flatMap(({ from, to, slant }) => {
      const [x0, x1, y0, y1] = [
        Math.min(from[0], to[0]),
        Math.max(from[0], to[0]),
        Math.min(from[1], to[1]),
        Math.max(from[1], to[1]),
      ];
      const cells: string[] = [];
      for (let x = x0; x <= x1; x++)
        for (let y = y0; y <= y1; y++) {
          const along = (x - from[0]) * (to[1] - from[1]) === (y - from[1]) * (to[0] - from[0]);
          if (!slant || along) cells.push(`${x},${y}`);
        }
      return cells;
    }),
  );
  return inside.size > 0
    ? { number: inside.size / (o.across.length * o.up.length) }
    : refuse('there is no loop');
}

function above(f: FigureOf<'family'>, name: string): Set<string> {
  const out = new Set<string>();
  const walk = (n: string) =>
    f.links.forEach((l) => {
      if (l.to === n && !out.has(l.from)) {
        out.add(l.from);
        walk(l.from);
      }
    });
  walk(name);
  return out;
}
export function ancestors(f: Single, c: MeasureOf<'ancestors'>): Worked {
  const g = only(f, 'family');
  need(
    g.rows.flat().find((n) => n === c.of),
    c.of,
  );
  return { number: above(g, c.of).size };
}
export function pathTo(f: Single, c: Extract<Fact, { path: unknown }>): Worked {
  holds(
    above(only(f, 'family'), c.path.to).has(c.path.from),
    `no arrows lead from ${c.path.from} to ${c.path.to}`,
  );
  return { words: [c.path.to, c.path.from] };
}
export function itemsIn(f: Single, c: MeasureOf<'items_in'>): Worked {
  const { sets } = only(f, 'venn');
  const i = sets.findIndex((s) => s.name === c.of);
  return i < 0
    ? need<Worked>(null, c.of)
    : { number: sum(sets.slice(i).map((s) => s.items.length)) };
}
