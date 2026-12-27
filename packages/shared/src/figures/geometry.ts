// Plane geometry in the figure's own units, y upwards.
import type { Point } from './scene.ts';

export const rad = (d: number) => (d * Math.PI) / 180;
export const deg = (r: number) => (r * 180) / Math.PI;
export const add = (a: Point, b: Point): Point => [a[0] + b[0], a[1] + b[1]];
export const sub = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1]];
export const mul = (a: Point, k: number): Point => [a[0] * k, a[1] * k];
export const mid = (a: Point, b: Point): Point => mul(add(a, b), 0.5);
export const len = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const polar = (c: Point, r: number, a: number): Point => [
  c[0] + r * Math.cos(rad(a)),
  c[1] + r * Math.sin(rad(a)),
];
export const heading = (a: Point, b: Point) =>
  (deg(Math.atan2(b[1] - a[1], b[0] - a[0])) + 360) % 360;

/** The angle at `b` between `a` and `c`, 0 to 180. */
export function angleAt(a: Point, b: Point, c: Point): number {
  const d = Math.abs(heading(b, a) - heading(b, c));
  return d > 180 ? 360 - d : d;
}
/** The foot of the perpendicular from `p` to the line `ab`. */
export function foot(p: Point, a: Point, b: Point): Point {
  const d = sub(b, a);
  const t = ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2);
  return add(a, mul(d, t));
}
export function area(points: readonly Point[]): number {
  let s = 0;
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length] ?? p;
    s += p[0] * q[1] - q[0] * p[1];
  });
  return Math.abs(s) / 2;
}
export function bounds(points: readonly Point[]) {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
}

/** Of eight directions, the one furthest from every direction already in use. */
export function clearest(used: readonly number[]): number {
  let best = 45;
  let room = -1;
  for (const d of [45, 135, 315, 225, 0, 180, 270, 90]) {
    const gap = Math.min(
      360,
      ...used.map((u) => {
        const t = Math.abs(((u - d) % 360) + 360) % 360;
        return Math.min(t, 360 - t);
      }),
    );
    if (gap > room + 1) [best, room] = [d, gap];
  }
  return best;
}
