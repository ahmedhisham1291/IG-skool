import { add } from '../geometry.ts';
import type { Pen, Point, Scene } from '../scene.ts';
import { fit } from '../solids.ts';

/** Cubes as on dotty paper. The first row of `heights` is the back; the front looks lower left. */
export function drawCubes(heights: readonly (readonly number[])[], pen: Pen): Scene {
  const c = Math.cos(Math.PI / 6);
  const iso = (col: number, row: number, z: number): Point => [(col - row) * c, -(col + row) / 2 + z];
  const each = (f: (h: number, row: number, col: number) => void) => heights.forEach((r, i) => r.forEach((h, j) => { if (h) f(h, i, j); }));
  const all: Point[] = [];
  each((h, i, j) => { for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]] as const) all.push(iso(j + a, i + b, 0), iso(j + a, i + b, h)); });
  const { to, height } = fit(pen, all, 180, 40, 36);
  each((h, i, j) => {
    for (let z = 0; z < h; z++) {
      const q = (a: number, b: number, up: number) => to(iso(j + a, i + b, z + up));
      pen.shape([q(0, 0, 1), q(1, 0, 1), q(1, 1, 1), q(0, 1, 1)], { fill: 'paper' });
      pen.shape([q(0, 1, 0), q(1, 1, 0), q(1, 1, 1), q(0, 1, 1)], { fill: 'fill1' });
      pen.shape([q(1, 0, 0), q(1, 1, 0), q(1, 1, 1), q(1, 0, 1)], { fill: 'fill3' });
    }
  });
  const [R, C] = [heights.length, heights[0]?.length ?? 1];
  const f = to(iso(C / 2, R, 0));
  const s = to(iso(C, R / 2, 0));
  for (const [p, d, name] of [[f, -1, 'Front'], [s, 1, 'Side']] as const) {
    pen.arrow(add(p, [d * 28, 16]), add(p, [d * 9, 5]), { tone: 'accent' });
    pen.text(add(p, [d * 34, 27]), name);
  }
  return pen.scene(Math.max(height, Math.max(f[1], s[1]) + 27 + pen.font));
}
