// The lab "A missing length from a volume": every answer is worked out again here (docs/adr/0156).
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
const reach = (t) => {
  const at = Array.from({ length: t.max - t.min + 1 }, (_, i) => t.min + i).filter(
    (v) => volume({ ...t.p, [t.vary]: v }) === t.want,
  );
  assert.equal(at.length, 1, t.q);
};

const hand = {
  'work 1': [(6 * 5) / 2, 150 / ((6 * 5) / 2)],
  'work 2': [300 / 12],
  'work 3': [189 / 9, (2 * (189 / 9)) / 7],
  'practice 1': [(2 * (216 / 9)) / 8],
  'practice 3': [(60 / 15) * 10],
  'practice 5': [(2 * (224 / 8)) / 14],
  'practice 6': [24000 / 400],
  'practice 8': [(2 * (756 / 24)) / 9],
  'practice 9': (t) => {
    const [b, h] = t.match(/\d+/g).map(Number);
    return (b * h) / 2 === 24;
  },
  'practice 10': () => {
    const h = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((v) => ((2 * v * v) / 2) * 5 === 180);
    assert.equal(h.length, 1);
    return [h[0], 2 * h[0]];
  },
  // The choices in words, read and decided one by one.
  'practice 2': 'End 16 cm², length 6 cm',
  'practice 4': 'Base 7 cm, height 8 cm',
  'practice 7': 'The half was forgotten',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.deepEqual([16 * 6, 12 * 9, 18 * 5], [96, 108, 90]);
  assert.equal((7 * 8 * 8) / 2, 224);
  assert.equal((9 * 4 * 10) / 2, 180);
  // The drawings have the hidden lengths.
  assert.deepEqual(
    [data.work[0], data.work[1], data.work[2], data.practice[0], data.practice[7]].map((q) =>
      volume(q.pic[1]),
    ),
    [150, 300, 189, 216, 756],
  );
  for (const t of data.vary) reach(t);
  assert.deepEqual(
    data.vary.map((t) => t.want),
    [90, 126, 80],
  );
});
