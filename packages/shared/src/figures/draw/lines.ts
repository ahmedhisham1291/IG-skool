import { heading, polar } from '../geometry.ts';
import { angleMark, parallelMarks, sketchNote } from '../marks.ts';
import type { Pen } from '../pen.ts';
import type { Point, Scene } from '../scene.ts';
import type { DrawnOf } from '../schema/drawn.ts';

type F = DrawnOf<'lines'>;
type G = F['figure'];

const finish = (pen: Pen, height: number, sketch: boolean): Scene =>
  pen.scene(sketch ? sketchNote(pen, height) : height);
const away = (c: Point, r: number, a: number): Point => {
  const p = polar([0, 0], r, a);
  return [c[0] + p[0], c[1] - p[1]];
};

export function drawLines(f: F, pen: Pen): Scene {
  return f.figure.form === 'point'
    ? atPoint(f.figure, f.sketch, pen)
    : crossing(f.figure, f.sketch, pen);
}

function atPoint(g: Extract<G, { form: 'point' }>, sketch: boolean, pen: Pen): Scene {
  const full = g.angles.reduce((t, a) => t + a.size, 0) > 200;
  const c: Point = [pen.o.width / 2, full ? 98 : 104];
  const R = Math.min(94, pen.o.width * 0.42);
  let a = 180;
  g.angles.forEach((x, i) => {
    const [p, q] = [away(c, R, a), away(c, R, a - x.size)];
    pen.line(c, p, { w: 1.75 });
    pen.line(c, q, { w: 1.75 });
    angleMark(pen, c, p, q, x.text, { reflex: x.size > 180, far: i % 2 ? 1.25 : 1 });
    a -= x.size;
  });
  return finish(pen, full ? 200 : 118, sketch);
}

function crossing(g: Extract<G, { form: 'parallel' | 'cross' }>, sketch: boolean, pen: Pen): Scene {
  const A = g.angle;
  const count = g.form === 'parallel' ? g.count : 1;
  const gap = 84;
  const half = Math.min(pen.o.width / 2 - 8, 138);
  const reach = 42 / Math.sin((A * Math.PI) / 180);
  // Everything is placed around the middle of the figure and then turned as one piece.
  const T = g.turn;
  const spin = (x: number, y: number): Point =>
    polar([0, 0], Math.hypot(x, y), heading([0, 0], [x, y]) + T);
  const cross = (i: number): [number, number] => {
    const y = ((count - 1) / 2 - i) * gap;
    return [y / Math.tan((A * Math.PI) / 180), y];
  };
  const cut = T === 0 ? half : Math.min(half, 92 + 12 * count);
  const rows = Array.from({ length: count }, (_, i): [Point, Point] => {
    const [x, y] = cross(i);
    return T === 0 ? [spin(-half, y), spin(half, y)] : [spin(x - cut, y), spin(x + cut, y)];
  });
  const [t0, t1] = [cross(0), cross(count - 1)];
  const u = polar([0, 0], reach, A);
  const through: [Point, Point] = [
    spin(t0[0] + u[0], t0[1] + u[1]),
    spin(t1[0] - u[0], t1[1] - u[1]),
  ];
  const all = [...rows.flat(), ...through];
  const [lo, hi] = [Math.min(...all.map((p) => p[1])), Math.max(...all.map((p) => p[1]))];
  const [xl, xr] = [Math.min(...all.map((p) => p[0])), Math.max(...all.map((p) => p[0]))];
  const k = Math.min(1, (pen.o.width - 8) / (xr - xl));
  const to = (p: Point): Point => [
    pen.o.width / 2 + (p[0] - (xl + xr) / 2) * k,
    6 + (hi - p[1]) * k,
  ];
  for (const [l, r] of rows) {
    pen.line(to(l), to(r), { w: 1.75 });
    if (count > 1) parallelMarks(pen, to(l), to(r), 1, 0.88);
  }
  pen.line(to(through[0]), to(through[1]), { w: 1.75 });
  const arms = {
    above_right: [0, A],
    above_left: [A, 180],
    below_left: [180, 180 + A],
    below_right: [180 + A, 360],
  } as const;
  for (const l of g.labels) {
    const at = to(spin(...cross(('line' in l ? l.line : 1) - 1)));
    const [a, b] = arms[l.spot];
    angleMark(pen, at, away(at, 50, a + T), away(at, 50, b + T), l.text);
  }
  return finish(pen, 12 + (hi - lo) * k, sketch);
}
