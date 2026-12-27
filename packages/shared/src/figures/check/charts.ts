// The checks of charts, tables, the number line and the coordinate grid.
import { clip } from '../compile/index.ts';
import { FigureError } from '../compile/text.ts';
import type { FigureOf, Single } from '../schema/index.ts';
import type { MeasureOf } from './schema.ts';
import { holds, need, only, readNumber, refuse, sum, type Worked } from './worked.ts';

type Grid = FigureOf<'grid'>;
type P = readonly [number, number];

export function midpoint(f: Single, c: MeasureOf<'midpoint'>): Worked {
  const g = only(f, 'grid');
  const at = (n: string): P => {
    const point = g.points.find((p) => p.name === n);
    return need(point, n).at;
  };
  const [a, b] = [at(c.of[0]), at(c.of[1])];
  return { numbers: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], ordered: true };
}
function straight(g: Grid, i: number): { m: number; c: number } {
  const l = need(g.lines[i], `line ${i}`);
  if ('x' in l) throw new FigureError('A vertical line has no gradient');
  if (!clip(l.m, l.c, g)) refuse('the line is not on the grid');
  return l;
}
export const gradient = (f: Single, c: MeasureOf<'gradient'>): Worked => ({
  number: straight(only(f, 'grid'), c.of).m,
});
export const intercept = (f: Single, c: MeasureOf<'y_intercept'>): Worked => ({
  number: straight(only(f, 'grid'), c.of).c,
});
export function flatLength(f: Single, c: MeasureOf<'flat_length'>): Worked {
  const { points } = need(only(f, 'grid').paths[c.of], `path ${c.of}`);
  const flat = points
    .slice(1)
    .flatMap((q, i) => (q[1] === points[i]?.[1] ? [Math.abs(q[0] - (points[i]?.[0] ?? 0))] : []));
  if (flat.length !== 1) refuse('the path has not exactly one flat part');
  return { number: flat[0] ?? 0 };
}

type Series = {
  labels: string[];
  series: { name?: string | undefined; values: (number | null)[] }[];
};
function seriesOf(f: Single): Series {
  const g = only(f, 'bars', 'line');
  return { labels: g.kind === 'bars' ? g.categories : g.times, series: g.series };
}
const pick = (s: Series, name: string | undefined) =>
  need(
    name === undefined ? s.series[0] : s.series.find((x) => x.name === name),
    `the series ${name ?? ''}`,
  ).values;
const place = (s: Series, at: string) => {
  const i = s.labels.indexOf(at);
  return i < 0 ? need<number>(null, at) : i;
};

export function total(f: Single, c: MeasureOf<'total'>): Worked {
  if (f.kind === 'frequency') return { number: sum(need(f.bars ?? f.polygons[0]?.values, 'bars')) };
  const s = seriesOf(f);
  const all = c.series === undefined ? s.series.map((x) => x.values) : [pick(s, c.series)];
  return { number: sum(all.flat().map((v) => v ?? 0)) };
}
export function value(f: Single, c: MeasureOf<'value'>): Worked {
  const s = seriesOf(f);
  return { number: need(pick(s, c.series)[place(s, c.at)], `a value at ${c.at}`) };
}
export function difference(f: Single, c: MeasureOf<'difference'>): Worked {
  const s = seriesOf(f);
  if (s.series.length !== 2) refuse('a difference is between two series');
  const [a, b] = s.series.map((x) => need(x.values[place(s, c.at)], `a value at ${c.at}`));
  return { number: Math.abs((a ?? 0) - (b ?? 0)) };
}
export function greatestStep(f: Single, c: MeasureOf<'greatest_rise' | 'greatest_fall'>): Worked {
  const s = seriesOf(f);
  const v = pick(s, c.series).map((x) => need(x, 'every value'));
  const way = c.measure === 'greatest_rise' ? 1 : -1;
  const steps = v.slice(1).map((x, i) => way * (x - (v[i] ?? 0)));
  const i = place(s, c.from);
  const best = steps[i] ?? 0;
  if (best <= 0 || steps.some((x, k) => k !== i && x >= best))
    refuse(`the change from ${c.from} is not the greatest`);
  return { words: [c.from, s.labels[i + 1] ?? ''] };
}

export function frequencySide(
  f: Single,
  c: MeasureOf<'frequency_from' | 'frequency_below'>,
): Worked {
  const g = only(f, 'frequency');
  const v = need(g.bars, 'bars');
  if (!g.edges.includes(c.at)) refuse(`${c.at} is not a class boundary`);
  const from = c.measure === 'frequency_from';
  return { number: sum(v.filter((_, i) => (g.edges[i] ?? 0) >= c.at === from)) };
}
export function modalClass(f: Single, c: MeasureOf<'modal_class'>): Worked {
  const g = only(f, 'frequency');
  const line = c.of === undefined ? g.polygons[0] : g.polygons.find((p) => p.name === c.of);
  const v = need(c.of === undefined ? (g.bars ?? line?.values) : line?.values, 'these frequencies');
  const top = Math.max(...v);
  const i = v.indexOf(top);
  if (v.lastIndexOf(top) !== i || g.edges[i] !== c.edges[0] || g.edges[i + 1] !== c.edges[1])
    refuse(`${c.edges.join(' to ')} is not the one modal class`);
  return { numbers: [...c.edges], ordered: true };
}

export function sector(f: Single, c: MeasureOf<'sector_angle' | 'sector_of_total'>): Worked {
  const g = only(f, 'pie');
  const share =
    need(
      g.sectors.find((s) => s.name === c.of),
      c.of,
    ).value / sum(g.sectors.map((s) => s.value));
  return { number: share * (c.measure === 'sector_angle' ? 360 : c.total) };
}

/** The least-squares line of the points, and how closely they follow it (−1 to 1). */
function fit(points: readonly P[]) {
  const k = points.length;
  const [mx, my] = [sum(points.map((p) => p[0])) / k, sum(points.map((p) => p[1])) / k];
  const sxy = sum(points.map((p) => (p[0] - mx) * (p[1] - my)));
  const sxx = sum(points.map((p) => (p[0] - mx) ** 2));
  const syy = sum(points.map((p) => (p[1] - my) ** 2));
  return { r: sxy / (Math.sqrt(sxx * syy) || 1) };
}
export function correlation(f: Single, c: MeasureOf<'correlation'>): Worked {
  const { r } = fit(only(f, 'scatter').points);
  if (c.sign === 'none')
    return Math.abs(r) < 0.25
      ? { words: ['no'] }
      : refuse(`the points follow a line (${r.toFixed(2)})`);
  if ((c.sign === 'positive' ? r : -r) < c.at_least) refuse(`the correlation is ${r.toFixed(2)}`);
  return { words: c.at_least >= 0.9 ? ['strong', c.sign] : [c.sign] };
}
export function lineAt(f: Single, c: MeasureOf<'line_at'>): Worked {
  if (f.kind === 'grid') {
    const l = straight(f, c.of);
    return { number: l.m * c.x + l.c };
  }
  const l = need(only(f, 'scatter').lines[c.of], `line ${c.of}`);
  return {
    number: l.from[1] + ((l.to[1] - l.from[1]) * (c.x - l.from[0])) / (l.to[0] - l.from[0]),
  };
}
export function outlier(f: Single, c: MeasureOf<'furthest_from_line'>): Worked {
  const { points } = only(f, 'scatter');
  // Without the outlier the others lie closest to a line.
  const tight = points.map((_, i) => Math.abs(fit(points.filter((_, k) => k !== i)).r));
  const i = tight.indexOf(Math.max(...tight));
  return points[i]?.[0] === c.x
    ? { number: c.x }
    : refuse(`the point furthest from the line is at ${points[i]?.[0] ?? '?'}`);
}

/** The numbers of a stem-and-leaf diagram, by its key. */
function leaves(f: Single, panelSide: 'left' | 'right' = 'right'): number[] {
  const g = only(f, 'stem');
  const key = panelSide === 'left' ? (g.left_key ?? g.key) : g.key;
  const shown = Number(/-?\d+(\.\d+)?/.exec(key.means.replace('−', '-'))?.[0]);
  const scale = shown / (key.stem * 10 + key.leaf);
  if (!Number.isFinite(scale) || scale <= 0) refuse('the key does not say what a leaf means');
  return g.stems
    .flatMap((s, i) => (g[panelSide]?.[i] ?? []).map((l) => (s * 10 + l) * scale))
    .sort((a, b) => a - b);
}
export const middle = (v: readonly number[]) =>
  ((v[Math.floor((v.length - 1) / 2)] ?? 0) + (v[Math.ceil((v.length - 1) / 2)] ?? 0)) / 2;

/** The numbers a frequency table or a stem-and-leaf diagram holds. */
function dataOf(f: Single): number[] {
  if (f.kind === 'stem') return leaves(f);
  const rows = only(f, 'table').rows;
  const pairs =
    f.kind === 'table' && f.heads === 'left'
      ? (rows[0] ?? []).map((_, i) => rows.map((r) => r[i]))
      : rows;
  const data = pairs.slice(1).flatMap((r) => {
    const [v, k] = [readNumber(r[0] ?? ''), readNumber(r[1] ?? '')];
    if (Number.isNaN(v) || !Number.isInteger(k) || k < 0 || k > 1000)
      refuse('this is not a table of values and frequencies');
    return Array.from({ length: k }, () => v);
  });
  return data.sort((a, b) => a - b);
}
export function average(f: Single, c: MeasureOf<'median' | 'range' | 'mode' | 'mean'>): Worked {
  const v = dataOf(f);
  if (v.length === 0) refuse('there are no numbers');
  if (c.measure === 'median') return { number: middle(v) };
  if (c.measure === 'range') return { number: (v.at(-1) ?? 0) - (v[0] ?? 0) };
  if (c.measure === 'mean') return { number: sum(v) / v.length };
  const often = (x: number) => v.filter((y) => y === x).length;
  const top = Math.max(...v.map(often));
  const modes = [...new Set(v.filter((x) => often(x) === top))];
  return modes.length === 1 ? { number: modes[0] ?? 0 } : refuse('there is not one mode');
}
export function groupedMean(f: Single): Worked {
  const classes = only(f, 'table')
    .rows.slice(1)
    .map((r) => {
      const [lo, hi] = (r[0] ?? '').match(/\d+(\.\d+)?/g)?.map(Number) ?? [];
      return { mid: ((lo ?? Number.NaN) + (hi ?? Number.NaN)) / 2, k: readNumber(r[1] ?? '') };
    });
  const mean = sum(classes.map((c) => c.mid * c.k)) / sum(classes.map((c) => c.k));
  return Number.isFinite(mean)
    ? { number: mean }
    : refuse('this is not a table of classes and frequencies');
}

/** An empty cell worked out from the totals of its row and column, as often as it takes. */
export function cell(f: Single, c: MeasureOf<'cell'>): Worked {
  const rows = only(f, 'table')
    .rows.slice(1)
    .map((r) => r.slice(1).map((t) => (t === null ? null : readNumber(t))));
  const wide = rows[0]?.length ?? 0;
  const lines = [
    ...rows.map((_, r) => Array.from({ length: wide }, (_, k) => [r, k] as const)),
    ...Array.from({ length: wide }, (_, k) => rows.map((_, r) => [r, k] as const)),
  ];
  const get = ([r, k]: P) => rows[r]?.[k] ?? null;
  for (let again = true; again;) {
    again = false;
    for (const l of lines) {
      const gaps = l.filter((p) => get(p) === null);
      const [gap] = gaps;
      if (gaps.length !== 1 || !gap) continue;
      const last = l.at(-1);
      const parts = sum(l.slice(0, -1).map((p) => get(p) ?? 0));
      const row = rows[gap[0]];
      if (!row || !last) continue;
      row[gap[1]] = gap === last ? parts : (get(last) ?? 0) - parts;
      again = true;
    }
  }
  for (const l of lines) {
    const v = l.map(get);
    if (
      v.every((x) => x !== null) &&
      Math.abs(sum(v.slice(0, -1) as number[]) - (v.at(-1) ?? 0)) > 1e-9
    )
      refuse('the totals do not add up');
  }
  return { number: need(rows[c.row - 1]?.[c.column - 1], 'a cell that can be worked out') };
}
export function shareOfCells(f: Single, c: MeasureOf<'share_of_cells'>): Worked {
  const inner = only(f, 'table')
    .rows.slice(1)
    .flatMap((r) => r.slice(1));
  return { number: inner.filter((t) => t === c.value).length / inner.length };
}

export function integerEnd(
  f: Single,
  c: MeasureOf<'smallest_integer' | 'largest_integer'>,
): Worked {
  const r = need(only(f, 'number_line').ranges[0], 'a range');
  const low = c.measure === 'smallest_integer';
  const end = need(low ? r.from : r.to, 'an end');
  const whole = low ? Math.ceil(end.at) : Math.floor(end.at);
  return { number: whole === end.at && !end.included ? whole + (low ? 1 : -1) : whole };
}
export const pointAt = (f: Single, c: MeasureOf<'point'>): Worked => ({
  number: need(
    only(f, 'number_line').points.find((p) => p.name === c.of),
    c.of,
  ).at,
});
type Range = {
  from: number | null;
  from_included?: boolean | undefined;
  to: number | null;
  to_included?: boolean | undefined;
};
export function range(f: Single, c: Range): Worked {
  const r = need(only(f, 'number_line').ranges[0], 'a range');
  const same = (
    e: { at: number; included: boolean } | null,
    at: number | null,
    inside: boolean | undefined,
  ) => (e === null ? at === null : e.at === at && e.included === inside);
  if (!same(r.from, c.from, c.from_included) || !same(r.to, c.to, c.to_included))
    refuse('the ends or their circles differ');
  const sign = (inside: boolean | undefined) => (inside ? '≤' : '<');
  if (c.from !== null && c.to !== null)
    return { text: `${c.from}${sign(c.from_included)}x${sign(c.to_included)}${c.to}` };
  return {
    text:
      c.from === null
        ? `x${sign(c.to_included)}${c.to}`
        : `x${c.from_included ? '≥' : '>'}${c.from}`,
  };
}

export function axisFromZero(f: Single, expected: boolean): Worked {
  const { y } = only(f, 'bars', 'line', 'frequency', 'scatter');
  return holds((y.min === 0) === expected, `the axis starts at ${y.min}`);
}
