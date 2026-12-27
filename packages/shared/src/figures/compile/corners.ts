// Where the corners and named points of a shape are, in the author's own units.
import { add, heading, mul, polar, sub } from '../geometry.ts';
import type { Point } from '../scene.ts';
import type { FigureOf } from '../schema/index.ts';
import { FigureError } from './text.ts';

export type ShapeFigure = FigureOf<'shape'>;
export type Part = ShapeFigure['parts'][number];
export type RoundPart = Extract<Part, { radius: number }>;
export type Points = Map<string, Point>;
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const SPAN = { circle: 360, semicircle: 180, quarter: 90 } as const;

export const isRound = (p: Part): p is RoundPart => 'radius' in p;
export const centreOf = (p: Part): Point => p.at ?? [0, 0];

/** The corners of a part before it is placed, anticlockwise from its lower left corner. */
function corners(p: Part): Point[] {
  switch (p.shape) {
    case 'triangle': {
      const g = p.given;
      if ('sides' in g) {
        const [c, a, b] = g.sides; // AB, BC, CA
        const x = (b * b + c * c - a * a) / (2 * c);
        return [
          [0, 0],
          [c, 0],
          [x, Math.sqrt(Math.max(0, b * b - x * x))],
        ];
      }
      if ('apex' in g)
        return [
          [0, 0],
          [g.base, 0],
          [g.apex, g.height],
        ];
      const rad = (a: number) => (a * Math.PI) / 180;
      const side =
        'left_side' in g
          ? g.left_side
          : (g.base * Math.sin(rad(g.right_angle))) / Math.sin(rad(g.left_angle + g.right_angle));
      return [[0, 0], [g.base, 0], polar([0, 0], side, g.left_angle)];
    }
    case 'rectangle':
      return [
        [0, 0],
        [p.width, 0],
        [p.width, p.height],
        [0, p.height],
      ];
    case 'parallelogram':
      return [
        [0, 0],
        [p.base, 0],
        [p.base + p.shift, p.height],
        [p.shift, p.height],
      ];
    case 'trapezium':
      return [
        [0, 0],
        [p.base, 0],
        [p.shift + p.top, p.height],
        [p.shift, p.height],
      ];
    case 'kite':
      return [
        [0, 0],
        [p.width / 2, p.down],
        [0, p.down + p.up],
        [-p.width / 2, p.down],
      ];
    case 'regular': {
      const out: Point[] = [[0, 0]];
      for (let i = 0; i < p.sides - 1; i++)
        out.push(polar(out.at(-1) ?? [0, 0], p.side, (i * 360) / p.sides));
      return out;
    }
    case 'polygon':
      return p.points.map((q): Point => [q[0], q[1]]);
    default:
      return [];
  }
}

/** The corners of a part where the figure puts them. */
export const placed = (p: Part): Point[] =>
  corners(p).map((q) => {
    const r = Math.hypot(q[0], q[1]);
    return add(centreOf(p), r === 0 ? q : polar([0, 0], r, heading([0, 0], q) + (p.turn ?? 0)));
  });

export function get(points: Points, name: string): Point {
  const p = points.get(name);
  if (!p) throw new FigureError(`There is no point ${name} on this figure`);
  return p;
}
export const split = (names: string): string[] => names.match(/[A-Z]['′]?/g) ?? [];
export function twoNames(names: string): [string, string] {
  const [a, b] = split(names);
  return [a ?? '', b ?? ''];
}
export function ends(points: Points, side: string): [Point, Point] {
  const [a, b] = twoNames(side);
  return [get(points, a), get(points, b)];
}

/** A shape as points: each part's corners, each circle, and every named point. */
export interface Placed {
  corners: Point[][];
  rounds: Map<number, { centre: Point; radius: number }>;
  points: Points;
}

/** Puts a shape together; `move` and `grow` change it for a sketch, the named points follow. */
export function place(
  f: ShapeFigure,
  move: (p: Point) => Point = (p) => p,
  grow: (part: number) => number = () => 1,
): Placed {
  const at: Points = new Map();
  const rounds: Placed['rounds'] = new Map();
  let next = 0;
  const all = f.parts.map((p, i) => {
    if (isRound(p)) rounds.set(i, { centre: move(centreOf(p)), radius: p.radius * grow(i) });
    const c = placed(p).map(move);
    c.forEach((q, k) => {
      const n = p.names ? p.names[k] : LETTERS[next + k];
      if (n && !at.has(n)) at.set(n, q);
    });
    if (!p.names) next += c.length;
    return c;
  });
  for (const e of f.points) {
    if (at.has(e.name)) throw new FigureError(`Two points are named ${e.name}`);
    if ('on' in e) {
      const [a, b] = ends(at, e.on);
      at.set(e.name, add(a, mul(sub(b, a), e.ratio)));
      continue;
    }
    const round = rounds.get(e.circle);
    if (!round) throw new FigureError(`Part ${e.circle} is not a circle`);
    at.set(e.name, e.angle === null ? round.centre : polar(round.centre, round.radius, e.angle));
  }
  return { corners: all, rounds, points: at };
}
