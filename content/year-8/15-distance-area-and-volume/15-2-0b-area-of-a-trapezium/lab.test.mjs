// The lab "Area of a trapezium": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

/** The area inside a line of corners, measured without a formula for the shape. */
const measured = (p) =>
  Math.abs(
    p.reduce((t, [x, y], i) => t + x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * y, 0),
  ) / 2;
/** A trapezium, measured from its corners. */
const area = ({ a, b, h, k = (b - a) / 2 }) =>
  measured([
    [0, 0],
    [b, 0],
    [k + a, h],
    [k, h],
  ]);

const hand = {
  'steps 1': (q) => [q.pic[1].a + q.pic[1].b, (q.pic[1].a + q.pic[1].b) / 2, area(q.pic[1])],
  'steps 2': (q) => [area(q.pic[1])],
  'practice 1': (q) => [area(q.pic[1])],
  'practice 2': (q) => [area(q.pic[1])],
  'practice 4': [(2 * 84) / (9 + 12)],
  'practice 5': [(2 * 45) / 6 - 4],
  'practice 6': (q) => [Math.round(area(q.pic[1]) * 250)],
  'practice 7': (q) => [measured(q.pic[1].polys[0][0]) - measured(q.pic[1].polys[1][0])],
  'practice 9': [12 * 7 - area({ a: 8, b: 12, h: 7 })],
  // The choices in words, read and decided one by one.
  'steps 3': '3, 9 and 4',
  'practice 3': 'The half is missing',
  'practice 8': 'A parallelogram, 35 cm²',
  'practice 10': '4 times',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.equal(area(data.practice[2].pic[1]), 30);
  assert.equal(area(data.practice[3].pic[1]), 84, 'the drawing has the hidden height');
  assert.equal(area(data.practice[4].pic[1]), 45, 'the drawing has the hidden side');
  assert.equal(area({ a: 7, b: 7, h: 5, k: 0 }), 35);
  const p = data.steps[2].pic[1];
  assert.equal(area(p), 24);
  assert.equal(Math.hypot(p.b - p.k - p.a, p.h), p.s, 'the sloping side is drawn as it says');
  // Two of them make the parallelogram of the first step.
  for (const t of data.join) assert.equal(2 * area(t), (t.a + t.b) * t.h);
});
