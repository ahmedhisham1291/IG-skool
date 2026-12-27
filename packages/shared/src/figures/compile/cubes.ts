// Shapes made from cubes: the faces that can be seen, and the plan and elevations. The towers
// themselves stay on the server, because their heights say how many cubes there are.
import type { DrawnOf } from '../schema/drawn.ts';

export type Heights = readonly (readonly number[])[];
type Face = Extract<DrawnOf<'solid'>['solid'], { form: 'cubes' }>['faces'][number];
type P3 = readonly [number, number, number];

const SIDES = {
  top: { step: [0, 0, 1], at: (a: number, b: number): P3 => [a, b, 1] },
  front: { step: [0, 1, 0], at: (a: number, b: number): P3 => [a, 1, b] },
  right: { step: [1, 0, 0], at: (a: number, b: number): P3 => [1, a, b] },
} as const;
/** Each face is two triangles of the dotty paper; these are the middles of both, on the face. */
const HALVES = [
  [2 / 3, 1 / 3],
  [1 / 3, 2 / 3],
] as const;

/** The faces seen from above, front and right, the farthest first. */
export function visibleFaces(heights: Heights): Face[] {
  const filled = (c: number, r: number, z: number) => (heights[r]?.[c] ?? 0) > z && z >= 0;
  const all: { face: Face; depth: number; keys: string[] }[] = [];
  heights.forEach((row, r) =>
    row.forEach((h, c) => {
      for (let z = 0; z < h; z++)
        for (const side of ['front', 'right', 'top'] as const) {
          const { step, at } = SIDES[side];
          if (filled(c + step[0], r + step[1], z + step[2])) continue;
          const keys = HALVES.map(([a, b]) => {
            const [x, y, up] = at(a, b);
            const [col, line, high] = [c + x, r + y, z + up];
            return `${Math.round((col - line) * 3)}/${Math.round((2 * high - col - line) * 3)}`;
          });
          all.push({ face: [side, c, r, z], depth: c + r + z + 0.5, keys });
        }
    }),
  );
  const nearest = new Map<string, number>();
  for (const f of all)
    for (const k of f.keys) nearest.set(k, Math.max(nearest.get(k) ?? -1, f.depth));
  return all
    .filter((f) => f.keys.some((k) => nearest.get(k) === f.depth))
    .sort((a, b) => a.depth - b.depth)
    .map((f) => f.face);
}

export type View = 'plan' | 'front' | 'side';
/** The three views of towers of cubes, as rows of squares from the top down. */
export function viewsOf(heights: Heights): Record<View, string[]> {
  const cols = heights[0]?.length ?? 1;
  const front = Array.from({ length: cols }, (_, c) => Math.max(...heights.map((r) => r[c] ?? 0)));
  // From the right-hand side the front row is on the left.
  const side = heights.map((r) => Math.max(...r)).reverse();
  const tall = Math.max(...front);
  const up = (tops: number[]) =>
    Array.from({ length: tall }, (_, i) => tops.map((v) => (v >= tall - i ? '#' : '.')).join(''));
  return {
    plan: heights.map((r) => r.map((v) => (v > 0 ? '#' : '.')).join('')),
    front: up(front),
    side: up(side),
  };
}
