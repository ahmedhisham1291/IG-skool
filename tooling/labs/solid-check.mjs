/**
 * Solids worked out apart from the lab kit (docs/LAB_GUIDE.md): areas and volumes of prisms and cylinders, and
 * whether a plane is a plane of symmetry. Lengths are plain numbers, a face is a list of corners [x, y].
 */
import { area } from './plane-check.mjs';

const TINY = 1e-9;

/** To so many decimal places, as a kid writes it. */
export const places = (n, k = 1) => Number((Math.round((n + TINY) * 10 ** k) / 10 ** k).toFixed(k));
/** The number in front of π. */
export const inPi = (n) => places(n / Math.PI, 6);

/** The volume of a prism from its picture: { face, len }. */
export const prism = ({ face, len }) => area(face) * len;
export const cylinder = (r, h) => Math.PI * r * r * h;
/** The area of a cylinder with 0, 1 or 2 ends. */
export const skin = (r, h, ends = 2) => 2 * Math.PI * r * h + ends * Math.PI * r * r;
/** The area of a prism on a triangle with the sides a, b and c and the height up on a. */
export const triangular = (a, b, c, up, len) => (a + b + c) * len + a * up;
/** The area of a square pyramid with faces so high. */
export const squarePyramid = (b, face) => b * b + 2 * b * face;

const minus = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a.reduce((t, v, i) => t + v * b[i], 0);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

/** All corners of a prism, front and back. */
export const corners = ({ face, len }) => [0, len].flatMap((z) => face.map(([x, y]) => [x, y, z]));

/** Is the plane through these corners a mirror of the prism? Every corner must land on a corner. */
export function mirrors(solid, plane) {
  const n = cross(minus(plane[1], plane[0]), minus(plane[2], plane[0]));
  const all = corners(solid);
  return all.every((p) => {
    const k = (2 * dot(minus(p, plane[0]), n)) / dot(n, n);
    const image = p.map((v, i) => v - k * n[i]);
    return all.some((q) => Math.hypot(...minus(q, image)) < 1e-6);
  });
}

/** How many planes of symmetry has a solid with these corners? Each one is halfway between two of its corners. */
export function planes(all) {
  const found = new Set();
  const middle = [0, 1, 2].map((i) => all.reduce((t, p) => t + p[i], 0) / all.length);
  for (const a of all) {
    for (const b of all) {
      const n = minus(b, a);
      const long = Math.hypot(...n);
      if (long < 1e-6) continue;
      const u = n.map((v) => v / long);
      const image = (p) => {
        const k = 2 * dot(minus(p, middle), u);
        return p.map((v, i) => v - k * u[i]);
      };
      if (!all.every((p) => all.some((q) => Math.hypot(...minus(q, image(p))) < 1e-6))) continue;
      const first = u.find((v) => Math.abs(v) > 1e-6);
      found.add(u.map((v) => (Math.round(v * Math.sign(first) * 1e4) / 1e4 + 0).toFixed(4)).join());
    }
  }
  return found.size;
}

/** A regular polygon with n corners. */
export const regular = (n) =>
  Array.from({ length: n }, (_, i) => [
    Math.cos((2 * Math.PI * i) / n),
    Math.sin((2 * Math.PI * i) / n),
  ]);
/** The corners of a pyramid on that polygon. */
export const pyramid = (n) => [...regular(n).map(([x, y]) => [x, y, 0]), [0, 0, 2]];
