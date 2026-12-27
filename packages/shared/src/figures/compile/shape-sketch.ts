// "Not drawn to scale", really: a shape is stretched until nothing the kid must work out can be
// measured on it. Right angles, equal sides and parallel lines stay true (docs/adr/0135).
import { angleAt, bounds, foot, heading, len } from '../geometry.ts';
import type { Point } from '../scene.ts';
import { ends, get, isRound, type Placed, place, type ShapeFigure, split } from './corners.ts';
import { jitter, type RandomSource, shuffled } from './random.ts';
import { LEAST_MOVE } from './sizes.ts';
import { FigureError } from './text.ts';

/** Least change of a length next to every given one: a ruler must not find it. */
export const LEAST_STRETCH = 0.15;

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

/** How odd a sketch looks, 0 for not at all; null when something unknown could be measured on it. */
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
      if (u.lengths.has(k) && !(Math.abs(Math.log(change)) >= LEAST_STRETCH)) return null;
      // A longer side drawn shorter than a shorter one is out of scale, but odd to look at.
      if (v > w && (after.get(k) ?? 0) < (after.get(g) ?? 0)) price += 1.5;
    }
  }
  return price;
}

/** A way to change the shape, by a factor that a small jitter may still move. */
interface Change {
  k: number;
  make: (k: number) => { move?: (p: Point) => Point; grow?: (part: number) => number };
}
/** Bounds on the search, so that no figure of a pack can hold the import up. */
const MOST_DIRECTIONS = 40;
const MOST_STOPS = 9;
/** The factors tried, longer and shorter alike. */
export const FACTORS = [1.2, 1.35, 1.5, 1.7, 1.95, 2.2].flatMap((k) => [k, 1 / k]);
const WARPS = [1.4, 1.8, 1 / 1.4, 1 / 1.8];
const JITTER = 0.05;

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
    const make: Change['make'] = (k) => ({
      move: ([x, y]) => {
        const along = (x * c + y * s) * (k - 1);
        return [x + along * c, y + along * s];
      },
    });
    return FACTORS.map((k) => ({ k, make }));
  });
}

/** The stretch between two corners made longer or shorter, across or up: for steps and notches. */
function warps(was: Placed, axis: 0 | 1): Change[] {
  const stops = [
    ...new Set(
      [...was.corners.flat(), ...was.points.values()].map((p) => Math.round(p[axis] * 1e6) / 1e6),
    ),
  ].sort((a, b) => a - b);
  if (stops.length > MOST_STOPS) return [];
  return stops.slice(1).flatMap((hi, i) => {
    const lo = stops[i] ?? hi;
    const make: Change['make'] = (k) => {
      const along = (v: number) => v + (Math.min(Math.max(v, lo), hi) - lo) * (k - 1);
      return { move: (p) => (axis === 0 ? [along(p[0]), p[1]] : [p[0], along(p[1])]) };
    };
    return WARPS.map((k) => ({ k, make }));
  });
}

function changes(f: ShapeFigure, was: Placed): Change[] {
  // A circle stays a circle: it can only grow or shrink about its own centre.
  if (f.parts.some(isRound))
    return f.parts.flatMap((p, i) =>
      p.shape === 'circle'
        ? FACTORS.map((k) => ({
            k,
            make: (by: number) => ({ grow: (n: number) => (n === i ? by : 1) }),
          }))
        : [],
    );
  const up = warps(was, 1);
  const across = warps(was, 0);
  const both = across.flatMap((a) =>
    up.map((b): Change => ({
      k: a.k,
      make: (k) => ({ move: (p) => b.make(b.k).move?.(a.make(k).move?.(p) ?? p) ?? p }),
    })),
  );
  return [...stretches(was), ...across, ...up, ...both];
}

/** A circle that was inside the straight-sided parts stays inside them. */
function staysInside(was: Placed, now: Placed): boolean {
  const corners = was.corners.flat();
  if (corners.length === 0) return true;
  const b = bounds(corners);
  const inside = (r: { centre: Point; radius: number }) =>
    r.centre[0] - r.radius > b.x0 &&
    r.centre[0] + r.radius < b.x1 &&
    r.centre[1] - r.radius > b.y0 &&
    r.centre[1] + r.radius < b.y1;
  return [...was.rounds].every(([i, r]) => {
    const after = now.rounds.get(i);
    return !inside(r) || (after !== undefined && inside(after));
  });
}

/** One of the changes after which nothing unknown can be measured, at random; the least odd first. */
export function sketchShape(f: ShapeFigure, unknowns: Unknowns, random: RandomSource): Placed {
  const was = place(f);
  const attempt = (c: Change, k: number) => {
    const { move, grow } = c.make(k);
    const now = place(f, move, grow);
    if (!keepsMarks(f, was, now) || !staysInside(was, now)) return null;
    const odd = cost(f, unknowns, was, now);
    return odd === null ? null : { now, odd };
  };
  let best: { change: Change; now: Placed; odd: number } | null = null;
  for (const change of shuffled(changes(f, was), random)) {
    const found = attempt(change, change.k);
    if (found && (!best || found.odd < best.odd)) best = { change, ...found };
    if (best?.odd === 0) break;
  }
  if (!best)
    throw new FigureError(
      'This shape cannot be drawn out of scale: its marks fix it, or its circle does. Draw it to scale and say "figure_reads_answer": true, or change the marks',
    );
  const fine = attempt(best.change, best.change.k * Math.exp(jitter(JITTER, random)));
  return fine && fine.odd <= best.odd ? fine.now : best.now;
}
