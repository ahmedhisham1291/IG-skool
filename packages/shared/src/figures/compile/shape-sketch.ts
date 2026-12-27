// "Not drawn to scale", really: a shape is stretched until nothing the kid must work out can be
// measured on it. Right angles, equal sides and parallel lines stay true (docs/adr/0135).
import { angleAt, foot, heading, len } from '../geometry.ts';
import type { Point } from '../scene.ts';
import { ends, get, isRound, type Placed, place, type ShapeFigure, split } from './corners.ts';
import { LEAST_MOVE } from './sizes.ts';
import { FigureError } from './text.ts';

/** Least change of a length next to every given one: a ruler must not find it. */
export const LEAST_STRETCH = 0.08;

export interface Unknowns {
  angles: Set<string>;
  /** Lengths by name of what they measure: `AB`, `height 0`, `round 1`. */
  lengths: Set<string>;
}

/** Every length written on the figure, by name. */
function lengthsOf(f: ShapeFigure, s: Placed): Map<string, number> {
  const out = new Map<string, number>();
  for (const l of f.lengths) out.set(l.of, len(...ends(s.points, l.of)));
  f.heights.forEach((h, i) => {
    const p = get(s.points, h.from);
    out.set(`height ${i}`, len(p, foot(p, ...ends(s.points, h.to))));
  });
  f.round.forEach((r, i) => out.set(`round ${i}`, s.rounds.get(r.part)?.radius ?? 0));
  return out;
}

const angleOf = (s: Placed, at: string) => {
  const [a, b, c] = split(at).map((n) => get(s.points, n));
  return a && b && c ? angleAt(a, b, c) : 0;
};
const RIGHT = 1e-4;
const isRight = (a: number) => Math.abs(a - 90) < RIGHT;

/** What the marks promise: true of the sketch as it is of the figure. */
function keepsMarks(f: ShapeFigure, was: Placed, now: Placed): boolean {
  const turned = (a: Point, b: Point) => heading(a, b) % 180;
  const alike = (a: number, b: number) => Math.min(Math.abs(a - b), 180 - Math.abs(a - b)) < RIGHT;
  const square = was.corners.every((c, i) =>
    c.every((p, k) => {
      const [a, b] = [(k + c.length - 1) % c.length, (k + 1) % c.length];
      const [p0, p1, p2] = [now.corners[i]?.[a], now.corners[i]?.[k], now.corners[i]?.[b]];
      const [q0, q2] = [c[a], c[b]];
      if (!p0 || !p1 || !p2 || !q0 || !q2) return true;
      return !isRight(angleAt(q0, p, q2)) || isRight(angleAt(p0, p1, p2));
    }),
  );
  const marked = f.angles.every((a) => !isRight(angleOf(was, a.at)) || isRight(angleOf(now, a.at)));
  const equal = f.equal.every((g) => {
    const l = g.map((side) => len(...ends(now.points, side)));
    return l.every((v) => Math.abs(v / (l[0] ?? 1) - 1) < 1e-6);
  });
  const parallel = f.parallel.every((g) => {
    const h = g.map((side) => turned(...ends(now.points, side)));
    return h.every((v) => alike(v, h[0] ?? 0));
  });
  const feet = f.heights.every((h) => {
    const at = (s: Placed) => foot(get(s.points, h.from), ...ends(s.points, h.to));
    const [before, after] = [at(was), at(now)];
    return [...was.points].every(
      ([n, p]) => len(p, before) > 1e-6 || len(get(now.points, n), after) < 1e-6,
    );
  });
  return square && marked && equal && parallel && feet;
}

/** The cost of a sketch, or null when something unknown could still be measured on it. */
function cost(f: ShapeFigure, u: Unknowns, was: Placed, now: Placed): number | null {
  let price = 0;
  for (const a of f.angles) {
    const [x, y] = [angleOf(was, a.at), angleOf(now, a.at)];
    if (isRight(x) || Math.abs(x - 180) < RIGHT) continue;
    if (y < 14 || y > 166 || x > 90 !== y > 90) return null;
    const moved = Math.abs(x - y) >= LEAST_MOVE;
    if (!moved && u.angles.has(a.at)) return null;
    if (!moved) price += 5;
  }
  const [before, after] = [lengthsOf(f, was), lengthsOf(f, now)];
  for (const [k, v] of before) {
    for (const [g, w] of before) {
      if (g === k || u.lengths.has(g)) continue;
      const change = (after.get(k) ?? 0) / (after.get(g) ?? 1) / (v / w);
      if (u.lengths.has(k) && Math.abs(Math.log(change)) < LEAST_STRETCH) return null;
      // A longer side drawn shorter than a shorter one is out of scale, but odd to look at.
      if (v > w && (after.get(k) ?? 0) < (after.get(g) ?? 0)) price += 1.5;
    }
  }
  return price;
}

interface Change {
  move: (p: Point) => Point;
  grow?: (part: number) => number;
  price: number;
}
/** Bounds on the search, so that no figure of a pack can hold the import up. */
const MOST_DIRECTIONS = 40;
const MOST_STOPS = 9;
const STRETCHES = [1.25, 0.8, 1.4, 0.7, 1.6, 0.6];

/** Stretched along a direction of the figure, about any point: parallel lines stay parallel. */
function stretches(was: Placed): Change[] {
  const all = [...was.points.values()];
  const directions = new Set([0, 90]);
  all.forEach((p, i) =>
    all.slice(i + 1).forEach((q) => {
      if (len(p, q) > 1e-9) directions.add(Math.round((heading(p, q) % 180) * 1e6) / 1e6);
    }),
  );
  return [...directions].slice(0, MOST_DIRECTIONS).flatMap((d) => {
    const [c, s] = [Math.cos((d * Math.PI) / 180), Math.sin((d * Math.PI) / 180)];
    return STRETCHES.map((k): Change => ({
      price: Math.abs(Math.log(k)),
      move: ([x, y]) => {
        const along = (x * c + y * s) * (k - 1);
        return [x + along * c, y + along * s];
      },
    }));
  });
}

/** One stretch between two corners made longer or shorter, across or up: for steps and notches. */
function warps(was: Placed, axis: 0 | 1): Change[] {
  const stops = [
    ...new Set(
      [...was.corners.flat(), ...was.points.values()].map((p) => Math.round(p[axis] * 1e6) / 1e6),
    ),
  ].sort((a, b) => a - b);
  if (stops.length > MOST_STOPS) return [];
  const out: Change[] = [];
  for (let i = 0; i + 1 < stops.length; i++)
    for (const k of [1.4, 0.65, 1.8]) {
      const [lo, hi] = [stops[i] ?? 0, stops[i + 1] ?? 0];
      const along = (v: number) => v + (Math.min(Math.max(v, lo), hi) - lo) * (k - 1);
      out.push({
        price: 0.3 + Math.abs(Math.log(k)),
        move: (p) => (axis === 0 ? [along(p[0]), p[1]] : [p[0], along(p[1])]),
      });
    }
  return out;
}

function changes(f: ShapeFigure, was: Placed): Change[] {
  // A circle stays a circle: it can only grow or shrink about its own centre.
  if (f.parts.some(isRound))
    return f.parts.flatMap((p, i) =>
      p.shape === 'circle'
        ? [0.82, 0.7, 1.2].map((k): Change => ({
            move: (q) => q,
            grow: (part) => (part === i ? k : 1),
            price: Math.abs(Math.log(k)),
          }))
        : [],
    );
  const one = [...stretches(was), ...warps(was, 0), ...warps(was, 1)];
  const both = warps(was, 0).flatMap((a) =>
    warps(was, 1).map((b): Change => ({
      price: a.price + b.price,
      move: (p) => b.move(a.move(p)),
    })),
  );
  return [...one, ...both];
}

/** The mildest change after which nothing unknown can be measured. */
export function sketchShape(f: ShapeFigure, unknowns: Unknowns): Placed {
  const was = place(f);
  let best: { price: number; now: Placed } | null = null;
  for (const c of changes(f, was)) {
    if (best && c.price >= best.price) continue;
    const now = place(f, c.move, c.grow);
    if (!keepsMarks(f, was, now)) continue;
    const more = cost(f, unknowns, was, now);
    if (more !== null && (!best || c.price + more < best.price))
      best = { price: c.price + more, now };
  }
  if (!best)
    throw new FigureError(
      'This shape cannot be drawn out of scale: its marks fix it, or its circle does. Draw it to scale and say "figure_reads_answer": true, or change the marks',
    );
  return best.now;
}
