// The lab "Symmetry of regular polygons": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { figures, soundFigure } from '../../../../tooling/labs/angle-check.mjs';
import { checkLab, sum } from '../../../../tooling/labs/plain-check.mjs';

/** The corners round their middle: a regular polygon, or given points. */
const corners = ({ n, pts }) => {
  if (!pts)
    return Array.from({ length: n }, (_, i) => {
      const a = ((i * 360) / n + 90) * (Math.PI / 180);
      return [Math.cos(a), Math.sin(a)];
    });
  const mid = [0, 1].map((k) => sum(pts.map((p) => p[k])) / pts.length);
  return pts.map((p) => [p[0] - mid[0], p[1] - mid[1]]);
};
const fits = (a, b) => a.every((p) => b.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-6));
const spun = (pts, g) => {
  const [c, s] = [Math.cos((g * Math.PI) / 180), Math.sin((g * Math.PI) / 180)];
  return pts.map(([x, y]) => [x * c - y * s, x * s + y * c]);
};
const flipped = (pts, g) =>
  spun(
    spun(pts, -g).map(([x, y]) => [x, -y]),
    g,
  );
/** Lines and order, looked for at every half degree. */
const symmetry = (shape) => {
  const pts = corners(shape);
  const at = (most) => Array.from({ length: most * 2 }, (_, i) => i / 2);
  // A corner goes to a corner, or to the middle of two corners: these lines are all there can be.
  const lines = new Set();
  for (const p of pts)
    for (const q of pts) {
      const [x, y] = p === q ? p : [p[0] + q[0], p[1] + q[1]];
      const g =
        Math.hypot(x, y) > 1e-9
          ? Math.atan2(y, x)
          : Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2;
      const d = ((((g * 180) / Math.PI) % 180) + 180) % 180;
      if (fits(flipped(pts, d), pts)) lines.add(Math.round(d * 1e4) % 1800000);
    }
  const turns = at(360).filter((g) => g && fits(spun(pts, g), pts));
  return { lines: lines.size, order: turns.length + 1, turn: turns[0] ?? 360 };
};
const shape = (q) => symmetry(q.pic[1]);

const hand = {
  'work 1': (q) => [shape(q).lines, shape(q).turn],
  'work 2': [360 / 30],
  'practice 1': (q) => [shape(q).lines],
  'practice 2': (q) => [shape(q).order],
  'practice 3': 'No, the halves do not fit when you fold',
  'practice 4': (q) => [shape(q).lines],
  'practice 5': (q) => [shape(q).turn],
  'practice 6': 'A triangle with exactly two equal sides',
  'practice 7': (q) => [shape(q).lines, shape(q).order],
  'practice 8': [360 / 20],
  'practice 9': 'Its angles are not all equal',
  'practice 10': 'A regular pentagon',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const [fig, at] of figures(data)) soundFigure(fig, at);
  const found = data.fold.map((t) => {
    const pts = corners(t.shape);
    let lines = 0;
    for (let g = 0; g < 180; g += t.by) if (fits(flipped(pts, g), pts)) lines += 1;
    // The line of the lab stops at every line of symmetry.
    assert.equal(lines, symmetry(t.shape).lines, t.q);
    return lines;
  });
  assert.deepEqual(found, [3, 5, 2, 0]);
  for (const t of data.spin) {
    const s = symmetry(t.shape);
    assert.ok(t.ok.startsWith(`Order ${s.order}:`), t.q);
    assert.equal(s.turn % t.by, 0, t.q);
  }
  // The two lines of question 3 really are the diagonals.
  const { pts, lines } = data.practice[2].pic[1];
  assert.equal(Math.round((Math.atan2(pts[2][1], pts[2][0]) * 180) / Math.PI), lines[0]);
  assert.equal(180 - lines[0], lines[1]);
});
