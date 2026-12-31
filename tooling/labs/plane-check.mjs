// Works out bearings and transformations for the number tests of plain labs (docs/LAB_GUIDE.md, section 5), on its
// own: nothing here comes from the kit that draws them.
import { numbers } from './plain-check.mjs';

export const tidy = (n) => Math.round(n * 1e9) / 1e9 + 0;
/** The points of a text: "P is (2, −5)" gives [[2, -5]]. */
export const points = (text) =>
  [...text.matchAll(/\((−?[\d.]+), (−?[\d.]+)\)/g)].map((m) => numbers(m[0].replace(', ', ' ')));

/** A place a part of the way from a to b. */
export const along = (a, b, part) => a.map((v, i) => tidy(v + (b[i] - v) * part));
export const move = ([x, y], across, up) => [tidy(x + across), tidy(y + up)];
/** Reflections in x = at and y = at. */
export const mirrorX = ([x, y], at) => [tidy(2 * at - x), y];
export const mirrorY = ([x, y], at) => [x, tidy(2 * at - y)];
/** A clockwise turn, worked out with sines and cosines. */
export function turn([x, y], degrees, [cx, cy]) {
  const a = (-degrees * Math.PI) / 180;
  const [dx, dy] = [x - cx, y - cy];
  return [
    tidy(cx + dx * Math.cos(a) - dy * Math.sin(a)),
    tidy(cy + dx * Math.sin(a) + dy * Math.cos(a)),
  ];
}
export const grow = ([x, y], k, [cx, cy]) => [tidy(cx + k * (x - cx)), tidy(cy + k * (y - cy))];

export const distance = ([ax, ay], [bx, by]) => Math.hypot(bx - ax, by - ay);
/** The bearing of b from a, 0 to 360. */
export const bearing = ([ax, ay], [bx, by]) =>
  ((Math.atan2(bx - ax, by - ay) * 180) / Math.PI + 360) % 360;
/** The place at the end of a line on a bearing. */
export const walk = ([x, y], degrees, length) => [
  x + Math.sin((degrees * Math.PI) / 180) * length,
  y + Math.cos((degrees * Math.PI) / 180) * length,
];
/** The size of the angle at b in the triangle a, b, c. */
export function angle(a, b, c) {
  const d = Math.abs(bearing(b, a) - bearing(b, c));
  return d > 180 ? 360 - d : d;
}
/** The area inside corners given in order. */
export const area = (pts) =>
  Math.abs(
    pts.reduce((s, [x, y], i) => {
      const [u, v] = pts[(i + 1) % pts.length];
      return s + x * v - u * y;
    }, 0),
  ) / 2;
