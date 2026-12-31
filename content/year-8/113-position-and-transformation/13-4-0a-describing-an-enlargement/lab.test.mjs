// The lab "Describing an enlargement": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';
import { grow, points } from '../../../../tooling/labs/plane-check.mjs';

/** The factor and the centre that take A to B in the drawing, checked at every corner. */
const enlargement = (q) => {
  const [a, b] = q.pic[1].shapes.map((s) => s[1]);
  const k = (b[1][0] - b[0][0]) / (a[1][0] - a[0][0]);
  const c = [0, 1].map((i) => (k * a[0][i] - b[0][i]) / (k - 1));
  a.forEach((p, i) => assert.deepEqual(grow(p, k, c), b[i]));
  return { k, c };
};

const hand = {
  'work 1': [12 / 3],
  'work 2': (q) => {
    const [p, r] = points(q.q);
    const c = [2 * p[0] - r[0], 2 * p[1] - r[1]];
    assert.deepEqual(grow(p, 2, c), r);
    return c;
  },
  'work 3': (t) => ['The scale factor', 'The centre'].includes(t),
  'practice 1': (q) => [enlargement(q).k],
  'practice 3': [10 / 2.5],
  'practice 4': [18 / 3],
  'practice 6': (q) => [enlargement(q).k, ...enlargement(q).c],
  'practice 8': [35, 5 * 3],
  'practice 9': [5 / 2],
  // The choices in words, read and decided one by one.
  'practice 2': '(0, 2)',
  'practice 5': '3, because 12 ÷ 4 = 3',
  'practice 7': 'No, 8 ÷ 4 = 2, but 10 ÷ 6 is not 2',
  'practice 10': 'It stays where it is',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.match) {
    const [kind, k, cx, cy] = t.want;
    assert.equal(kind, 'grow');
    const image = t.pts.map((p) => grow(p, k, [cx, cy]));
    for (const [x, y] of image)
      assert.ok(x >= t.box[0] && x <= t.box[2] && y >= t.box[1] && y <= t.box[3]);
    assert.notDeepEqual(t.from, t.want);
  }
  const rays = data.practice[1];
  assert.equal(points(rays.options[rays.a])[0].join(), enlargement(rays).c.join());
  for (const [from] of rays.pic[1].rays) assert.deepEqual(from, enlargement(rays).c);
  assert.notEqual(8 / 4, 10 / 6);
});
