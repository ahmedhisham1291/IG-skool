// The lab "Volume of a triangular prism": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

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
const volume = (p) => round(end(p) * p.l);
/** The sloping side is drawn as long as it says (to 2%). */
const slopes = (p) =>
  assert.ok(Math.abs(Math.hypot(p.a ?? p.b / 2, p.h) - p.s) < 0.02 * p.s, `slope ${p.s}`);
const reach = (t) => {
  const at = Array.from({ length: t.max - t.min + 1 }, (_, i) => t.min + i).filter(
    (v) => volume({ ...t.p, [t.vary]: v }) === t.want,
  );
  assert.equal(at.length, 1, t.q);
};

const hand = {
  'work 1': (q) => [end(q.pic[1]), volume(q.pic[1])],
  'work 2': (q) => [volume(q.pic[1])],
  'practice 1': (q) => [volume(q.pic[1])],
  'practice 2': (q) => [volume(q.pic[1])],
  'practice 3': [(8 * 10 * 15) / 2],
  'practice 4': [round((1.2 * 0.5 * 0.8) / 2)],
  'practice 5': (q) => [volume(q.pic[1]) / 1000],
  'practice 6': (q) => [volume(q.pic[1]) * 2400],
  'practice 7': [2 ** 3],
  'practice 9': (q) => [volume(q.pic[1])],
  // The choices in words, read and decided one by one.
  'work 3': 'Both: they get 120',
  'practice 8': 'The slope was used as the height',
  'practice 10': 'Half of 20 is 10, 5 × 7 = 35, 35 × 10',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.equal((8 * 6 * 5) / 2, 120);
  assert.equal(volume(data.practice[7].pic[1]), 1200);
  assert.equal((10 * 9 * 30) / 2, 1350);
  for (const q of [data.work[1], data.practice[7]]) slopes(q.pic[1]);
  // Each target is reached at one whole number between the ends of the buttons.
  for (const t of data.vary.filter((v) => v.want)) reach(t);
  assert.deepEqual(
    data.vary.map((t) => t.want),
    [48, 60, undefined],
  );
});
