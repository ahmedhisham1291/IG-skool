import { add } from '../geometry.ts';
import type { Pen } from '../pen.ts';
import type { Point, Scene } from '../scene.ts';
import type { DrawnOf } from '../schema/drawn.ts';
import { fit } from '../solids.ts';

type Cubes = Extract<DrawnOf<'solid'>['solid'], { form: 'cubes' }>;
const C = Math.cos(Math.PI / 6);
const iso = (col: number, row: number, z: number): Point => [(col - row) * C, -(col + row) / 2 + z];
/** The four corners of a face of the cube at 0, 0, 0, and its colour. */
const FACES = {
  top: {
    fill: 'paper',
    corners: [
      [0, 0, 1],
      [1, 0, 1],
      [1, 1, 1],
      [0, 1, 1],
    ],
  },
  front: {
    fill: 'fill1',
    corners: [
      [0, 1, 0],
      [1, 1, 0],
      [1, 1, 1],
      [0, 1, 1],
    ],
  },
  right: {
    fill: 'fill3',
    corners: [
      [1, 0, 0],
      [1, 1, 0],
      [1, 1, 1],
      [1, 0, 1],
    ],
  },
} as const;

/** Cubes as on dotty paper, seen from above; the front looks lower left. The faces come farthest first. */
export function drawCubes(s: Cubes, pen: Pen): Scene {
  const faces = s.faces.map(([side, col, row, z]) => ({
    fill: FACES[side].fill,
    points: FACES[side].corners.map(([a, b, up]) => iso(col + a, row + b, z + up)),
  }));
  const all = faces.flatMap((f) => f.points);
  const { to, height } = fit(pen, all, 180, 40, 36);
  if (s.paper) dots(pen, all, to);
  for (const f of faces) pen.shape(f.points.map(to), { fill: f.fill });
  const [cols, rows] = s.size;
  const front = to(iso(cols / 2, rows, 0));
  const side = to(iso(cols, rows / 2, 0));
  for (const [p, d, name] of [
    [front, -1, 'Front'],
    [side, 1, 'Side'],
  ] as const) {
    pen.arrow(add(p, [d * 28, 16]), add(p, [d * 9, 5]), { tone: 'accent' });
    pen.text(add(p, [d * 34, 27]), name);
  }
  return pen.scene(Math.max(height, Math.max(front[1], side[1]) + 27 + pen.font));
}

function dots(pen: Pen, all: readonly Point[], to: (p: Point) => Point) {
  const ys = all.map((p) => p[1]);
  const side = Math.ceil(Math.max(...all.map((p) => Math.abs(p[0]))) / C) + 1;
  for (let a = -side; a <= side; a++)
    for (let b = Math.floor(Math.min(...ys)) - 1; b <= Math.max(...ys) + 1; b++) {
      const q = to([a * C, b + (Math.abs(a) % 2) / 2]);
      if (q[0] > 2 && q[0] < pen.o.width - 2 && q[1] > 4)
        pen.disc(q, 1.4, { tone: 'none', fill: 'axis', w: 0 });
    }
}
