// A shape as it is drawn: points in proportions out of 1000 and labels ready to print.
import { angleAt, bounds, foot, len, polar } from '../geometry.ts';
import type { Point } from '../scene.ts';
import { type DrawnOf, FULL } from '../schema/drawn.ts';
import {
  ends,
  get,
  isRound,
  place,
  type Placed,
  type ShapeFigure,
  SPAN,
  split,
  twoNames,
} from './corners.ts';
import type { RandomSource } from './random.ts';
import { sketchShape, type Unknowns } from './shape-sketch.ts';
import { degrees, FigureError, readLabel, withUnit } from './text.ts';
import type { Compiled } from './types.ts';

export type Fit = (p: Point) => [number, number];
const tenth = (v: number) => Math.round(v * 10) / 10 + 0;
/** Fits points into proportions: the longest side of their box is 1000. */
export function proportions(points: readonly Point[]): { to: Fit; k: number } {
  const b = bounds(points);
  const k = FULL / Math.max(b.x1 - b.x0, b.y1 - b.y0, 1e-9);
  return { to: (p) => [tenth((p[0] - b.x0) * k), tenth((p[1] - b.y0) * k)], k };
}

/** Points on the rim of each circle, so that its box is known. */
export const rims = (f: ShapeFigure, s: Placed): Point[] =>
  [...s.rounds].flatMap(([i, r]) => {
    const p = f.parts[i];
    if (!p || !isRound(p)) return [];
    const steps = SPAN[p.shape] / 15;
    return Array.from({ length: steps + 1 }, (_, k) =>
      polar(r.centre, r.radius, 15 * k + (p.turn ?? 0)),
    );
  });

export function compileShape(f: ShapeFigure, random: RandomSource): Compiled<'shape'> {
  const real = place(f);
  const unknowns: Unknowns = { angles: new Set(), lengths: new Set() };
  const letters: string[] = [];
  const read = (
    typed: string | undefined,
    value: number,
    measured: string,
    what: string,
    found: () => void,
  ) => {
    const label = readLabel(typed, value, measured, what);
    if (label.unknown) {
      found();
      letters.push(label.text);
    }
    return label.text;
  };
  const lengths = f.lengths.map((l) => {
    const v = len(...ends(real.points, l.of));
    const text = read(l.text, v, withUnit(v, f.unit, l.decimals), `The length ${l.of}`, () =>
      unknowns.lengths.add(l.of),
    );
    return { of: twoNames(l.of), text, arrows: l.arrows };
  });
  const heights = f.heights.map((h, i) => {
    const p = get(real.points, h.from);
    const v = len(p, foot(p, ...ends(real.points, h.to)));
    return read(h.text, v, withUnit(v, f.unit, 1), `The height from ${h.from}`, () =>
      unknowns.lengths.add(`height ${i}`),
    );
  });
  const round = f.round.map((r, i) => {
    const p = real.rounds.get(r.part);
    if (!p) throw new FigureError(`Part ${r.part} is not a circle`);
    const v = p.radius * (r.show === 'radius' ? 1 : 2);
    return {
      part: r.part,
      show: r.show,
      text: read(r.text, v, withUnit(v, f.unit, 1), `The ${r.show}`, () =>
        unknowns.lengths.add(`round ${i}`),
      ),
    };
  });
  const angles = f.angles.map((a) => {
    const [x, y, z] = split(a.at);
    const v = angleAt(
      get(real.points, x ?? ''),
      get(real.points, y ?? ''),
      get(real.points, z ?? ''),
    );
    if (a.right && Math.abs(v - 90) > 0.05)
      throw new FigureError(`Angle ${a.at} is marked right but is ${degrees(v)}`);
    const text =
      a.right && a.text === undefined
        ? undefined
        : read(a.text, v, degrees(v), `Angle ${a.at}`, () => unknowns.angles.add(a.at));
    return {
      at: [x ?? '', y ?? '', z ?? ''] as [string, string, string],
      right: a.right,
      ...(text === undefined ? {} : { text }),
    };
  });
  checkMarks(f, real);

  const sketch = f.scale === 'sketch';
  const s = sketch ? sketchShape(f, unknowns, random) : real;
  const { to, k } = proportions([...s.corners.flat(), ...s.points.values(), ...rims(f, s)]);
  const drawn: DrawnOf<'shape'> = {
    kind: 'shape',
    sketch,
    at: Object.fromEntries([...s.points].map(([n, p]) => [n, to(p)])),
    parts: f.parts.map((p, i) => {
      const r = s.rounds.get(i);
      return isRound(p) && r
        ? {
            shape: p.shape,
            centre: to(r.centre),
            radius: tenth(r.radius * k),
            turn: p.turn ?? 0,
            fill: p.fill,
          }
        : { points: (s.corners[i] ?? []).map(to), fill: p.fill };
    }),
    lines: f.lines.map((l) => {
      get(s.points, l.from);
      get(s.points, l.to);
      return l;
    }),
    lengths,
    heights: f.heights.map((h, i) => ({
      from: h.from,
      foot: to(foot(get(s.points, h.from), ...ends(s.points, h.to))),
      to: twoNames(h.to),
      text: heights[i] ?? '',
    })),
    angles,
    equal: f.equal.map((g) => g.map(twoNames)),
    parallel: f.parallel.map((g) => g.map(twoNames)),
    round,
    names: f.names_shown ? [...s.points.keys()] : [],
  };
  return { drawn, letters };
}

/** Sides marked equal or parallel really are. */
function checkMarks(f: ShapeFigure, s: Placed) {
  for (const g of f.equal) {
    const l = g.map((side) => len(...ends(s.points, side)));
    if (l.some((v) => Math.abs(v / (l[0] ?? 1) - 1) > 0.005))
      throw new FigureError(`${g.join(' and ')} are marked equal but are not`);
  }
  for (const g of f.parallel) {
    const h = g.map((side) => {
      const [a, b] = ends(s.points, side);
      return [b[0] - a[0], b[1] - a[1]] as const;
    });
    const [u] = h;
    if (
      u &&
      h.some(
        (v) => Math.abs(u[0] * v[1] - u[1] * v[0]) > 0.005 * Math.hypot(...u) * Math.hypot(...v),
      )
    )
      throw new FigureError(`${g.join(' and ')} are marked parallel but are not`);
  }
}
