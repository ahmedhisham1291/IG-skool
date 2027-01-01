// The lab "The midpoint of a line segment": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const shift = ([x, y], [a, b]) => [x + a, y + b];
/** A turn or an enlargement counted from its centre. */
const about = (c, p, turn) => shift(c, turn([p[0] - c[0], p[1] - c[1]]));
const half = ([x, y]) => [0 - x, 0 - y];
const middle = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const inside = ([x, y], box) => x >= box[0] && y >= box[1] && x <= box[2] && y <= box[3];

const hand = {
  'work 1': middle([3, 10], [9, 4]),
  'work 2': middle([-8, 5], [2, -1]),
  'practice 1': middle([3, 5], [17, 5]),
  'practice 2': middle([4, 1], [12, 7]),
  'practice 3': middle([0, 9], [0, -3]),
  'practice 4': middle([-6, -4], [-2, 8]),
  'practice 5': middle([3, 7], [8, 10]),
  'practice 6': (q) => middle(q.pic[1].dots[0][0], q.pic[1].dots[1][0]),
  'practice 7': about([5, 2], [1, -1], half),
  'practice 8': 'She took half of the difference',
  'practice 9': middle([-3, 4], [7, -2]),
  'practice 10': about([-2, 1], [-8, 7], half),
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.half) {
    const end = t.m ? about(t.m, t.a, half) : middle(t.a, t.b);
    for (const p of [end, t.from, t.a]) assert.ok(inside(p, t.box), t.q);
    for (const k of [0, 1]) assert.ok(Number.isInteger((end[k] - t.from[k]) / t.by), t.q);
    assert.notDeepEqual(end, t.from, t.q);
  }
  assert.deepEqual(middle([2, 5], [10, 9]), [6, 7]);
});
