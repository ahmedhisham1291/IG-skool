// The lab "Enlarging from a centre inside a shape": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';
import { grow, points } from '../../../../tooling/labs/plane-check.mjs';

const hand = {
  'work 1': [2 * 3, 1 * 3, ...grow([4 + 2, 4 + 1], 3, [4, 4])],
  'work 2': (q) => grow(points(q.q)[1], 2, points(q.q)[0]),
  'practice 1': (q) => grow(points(q.q)[1], 2, points(q.q)[0]),
  'practice 2': (q) => grow(points(q.q)[1], 3, points(q.q)[0]),
  'practice 3': (q) => {
    const { shapes, cross } = q.pic[1];
    const corners = points(q.parts.filter((p) => typeof p === 'string').join(' '));
    for (const c of corners) assert.ok(shapes[0][1].some((p) => p.join() === c.join()));
    return corners.flatMap((p) => grow(p, 2, cross[0]));
  },
  'practice 4': (q) => grow(points(q.q)[1], 2, points(q.q)[0]),
  'practice 5': [3 * 3, 2 * 3, 3 * 3 * (2 * 3)],
  'practice 6': (q) => grow(points(q.q)[1], 1 / 3, points(q.q)[0]),
  'practice 7': (q) => {
    const [c, p, r] = points(q.q);
    const k = (r[0] - c[0]) / (p[0] - c[0]);
    assert.deepEqual(grow(p, k, c), r);
    return [k];
  },
  'practice 9': (q) => grow(points(q.q)[1], 2, points(q.q)[0]),
  // The choices in words, read and decided one by one.
  'work 3': '(4, 4)',
  'practice 8': 'The square lies inside the image',
  'practice 10': 'Counted from (0, 0) and not from the centre',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.corner) {
    assert.equal(t.places.length, t.pts.length);
    const image = t.pts.map((p) => grow(p, t.k, t.c));
    for (const [x, y] of image)
      assert.ok(x >= t.box[0] && x <= t.box[2] && y >= t.box[1] && y <= t.box[3]);
    // The centre is inside: every corner of the image is further out on its own side.
    const xs = t.pts.map(([x]) => x);
    const ys = t.pts.map(([, y]) => y);
    assert.ok(t.c[0] > Math.min(...xs) && t.c[0] < Math.max(...xs));
    assert.ok(t.c[1] > Math.min(...ys) && t.c[1] < Math.max(...ys));
  }
});
