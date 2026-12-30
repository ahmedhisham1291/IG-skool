// The lab "Exact answers and working backwards": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const dp = (v, n = 1) => Number(v.toFixed(n));
const sf = (v, n = 3) => Number(v.toPrecision(n));
const { PI, sqrt } = Math;
const area = (r) => PI * r * r;
const round = (r) => 2 * PI * r;

const hand = {
  'exact 1': (q) => [2 * q.pic[1].r, q.pic[1].r ** 2],
  'exact 2': (q) => [2 * q.pic[1].r, q.pic[1].r ** 2],
  'back 1': [dp(22 / PI), dp(22 / PI / 2)],
  'back 2': [dp(60 / PI), dp(sqrt(60 / PI))],
  'practice 1': [24, 12 ** 2],
  'practice 2': [15 / 2],
  'practice 3': [sqrt(169)],
  'practice 4': [dp((9.4 / PI / 2) * 10, 0)],
  'practice 5': [dp(2 * sqrt(52.4 / PI), 2)],
  'practice 6': [dp(area(20.6 / PI / 2), 0)],
  'practice 7': [round(4) / round(1), area(4) / area(1)],
  // The choices in words, read and decided one by one.
  'practice 8': 'They halved, but they need the square root',
  'practice 9': '13.0 cm',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.equal(dp(sqrt(75 / PI), 2), 4.89);
  assert.equal(dp(75 / PI / 2), 11.9);
  assert.equal(dp(area(11.9), 0), 445);
  assert.equal(dp(40.8 / PI), 13);
  const [c, a, big] = data.grow;
  assert.equal(2 * c.want, 14);
  assert.equal(a.want ** 2, 36);
  assert.equal(big.want ** 2, 9 * big.r ** 2);
  for (const t of data.grow) assert.ok(t.r < t.want && t.want <= t.max);
});
