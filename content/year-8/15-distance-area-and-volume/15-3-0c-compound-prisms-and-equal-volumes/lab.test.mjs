// The lab "Compound prisms and equal volumes": every answer is worked out again here (docs/adr/0156).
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
const volume = (p) => round(end(p) * p.l);

const hand = {
  'work 1': (q) => [end(q.pic[1]), volume(q.pic[1])],
  'work 2': [7 * 6 * 6 - 210],
  'same 1': [(30 * 8) / 12],
  'same 2': [Math.floor(240 / 4 ** 3)],
  'practice 1': (q) => [volume(q.pic[1])],
  'practice 2': (q) => [volume(q.pic[1])],
  'practice 3': [(2 * (480 / 8 - 8 * 5)) / 8],
  'practice 4': [(2 * ((6 * 10 * 8) / 2 / 12)) / 8],
  'practice 6': [Math.floor(180 / 3 ** 3)],
  'practice 7': [2 * ((4 * 3 * 5) / 2)],
  'practice 9': [10 * 6 * 4 - 9 * 10],
  'practice 10': [(6 * 9 * 8) / 2 / 9 / 6],
  // The choices in words, read and decided one by one.
  'practice 5': 'Not always: the end can be smaller',
  'practice 8': 'They used a box, and counted the empty corners',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.equal(volume(data.practice[2].pic[1]), 480, 'the drawing has the hidden height');
  assert.equal(volume(data.practice[7].pic[1]), 520);
  for (const t of data.parts) {
    assert.equal(sum(t.parts.map((p) => p[3])), end(t.house));
    assert.ok(t.ok.includes(`${volume(t.house)} cm³`));
    assert.deepEqual(
      t.parts.map((p) => value(p[2].split(' = ')[0].replace('½', '0.5'))),
      t.parts.map((p) => p[3]),
    );
  }
});
