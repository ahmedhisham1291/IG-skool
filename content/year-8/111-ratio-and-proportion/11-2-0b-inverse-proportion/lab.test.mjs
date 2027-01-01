// The lab "Inverse proportion": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

/** a goes with b, and the product stays: what goes with c? */
const to = (a, b, c) => (a * b) / c;

const hand = {
  'work 1': [12 * 5, to(12, 5, 15)],
  'work 2': [20 * 18, to(20, 18, 24)],
  'work 3': [Math.floor((3 * 6) / 5), (((3 * 6) % 5) * 60) / 5],
  'work 4': [(8 * 10 * 3) / 6, (8 * 10 * 3) / 6 / 4],
  'practice 1': [(15 * 8) / 20],
  'practice 2': [(4 * 90) / 72],
  'practice 3': [to(4, 6, 3)],
  'practice 4': 'Area of a tile and the number of tiles for one floor',
  'practice 5': [to(4, 15, 5)],
  'practice 6': '10 cooks need 6 minutes',
  'practice 7': [8],
  'practice 8': '*y* is divided by 3',
  'practice 9': [to(40, 90, 30)],
  'practice 10': [(6 * 10 - 6 * 4) / (6 - 2)],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const [xs, ys] = data.practice[4].pic[1].map((r) => r.slice(1).map(Number));
  assert.equal(xs[0] * ys[0], xs[1] * ys[1]);
  assert.equal(to(5, 12, 10), 6);
  for (const t of data.area) {
    const all = t.from[0] * t.from[1];
    assert.ok(Number.isInteger(all / t.want), t.q);
    assert.ok(Number.isInteger((t.want - t.from[0]) / t.by), t.q);
    assert.ok(t.ok.startsWith(`${all} ÷ ${t.want} = ${all / t.want} `), t.ok);
  }
});
