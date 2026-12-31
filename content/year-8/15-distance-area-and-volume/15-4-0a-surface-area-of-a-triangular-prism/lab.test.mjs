// The lab "Surface area of a triangular prism": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, sum, value } from '../../../../tooling/labs/plain-check.mjs';

const round = (v) => Math.round(v * 1e6) / 1e6;
/** The area inside a line of corners, measured without a formula for the shape. */
const measured = (p) =>
  Math.abs(
    p.reduce((t, [x, y], i) => t + x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * y, 0),
  ) / 2;
/** The front of a prism: a triangle, or a house with walls r. */
const end = ({ b, h, a = b / 2, r = 0 }) =>
  round(
    measured(
      r
        ? [
            [0, 0],
            [b, 0],
            [b, r],
            [a, r + h],
            [0, r],
          ]
        : [
            [0, 0],
            [b, 0],
            [a, h],
          ],
    ),
  );
/** Two ends, and one rectangle for each side of the triangle. */
const surface = (p) => {
  const a = p.a ?? p.b / 2;
  return round(2 * end(p) + (p.b + Math.hypot(a, p.h) + Math.hypot(p.b - a, p.h)) * p.l);
};
/** The sloping side is drawn as long as it says (to 2%). */
const slopes = (p) =>
  assert.ok(Math.abs(Math.hypot(p.a ?? p.b / 2, p.h) - p.s) < 0.02 * p.s, `slope ${p.s}`);

const hand = {
  'work 1': [2, 3],
  'work 2': (q) => [2 * end(q.pic[1]), surface(q.pic[1]) - 2 * end(q.pic[1])],
  'practice 1': (q) => [surface(q.pic[1])],
  'practice 2': (q) => [surface(q.pic[1])],
  'practice 5': (q) => [surface(q.pic[1]) - q.pic[1].b * q.pic[1].l],
  'practice 6': (q) => [surface(q.pic[1])],
  'practice 7': [2 * (2 * 4 + 2 * 6 + 4 * 6)],
  'practice 9': [(108 - 2 * ((3 * 4) / 2)) / (3 + 4 + 5)],
  'practice 10': () => {
    const l = 240 / ((6 * 8) / 2);
    return [l, surface({ b: 6, h: 8, a: 0, l })];
  },
  // The choices in words, read and decided one by one.
  'practice 3': 'The volume',
  'practice 4': 'Yes, both have 216 cm²',
  'practice 8': 'About 10 000 cm²',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.equal(6 * 6 ** 2, 216);
  assert.equal(surface({ b: 8, h: 6, a: 0, l: 7 }), 216);
  assert.equal(Math.round(surface({ b: 98, h: 79, a: 0, l: 8 }) / 1000), 10);
  for (const q of [data.work[1], data.practice[0], data.practice[4]]) slopes(q.pic[1]);
  for (const t of data.parts) {
    const n = t.net;
    const a = n.a ?? n.b / 2;
    assert.deepEqual([Math.hypot(a, n.h), Math.hypot(n.b - a, n.h)], [n.s1, n.s2], 'the net folds');
    assert.equal(sum(t.parts.map((p) => p[3])), surface(n));
    assert.ok(t.ok.includes(`${surface(n)} cm²`));
    assert.deepEqual(
      t.parts.map((p) => value(p[2].split(' = ')[0].replace('½', '0.5'))),
      t.parts.map((p) => p[3]),
    );
  }
});
