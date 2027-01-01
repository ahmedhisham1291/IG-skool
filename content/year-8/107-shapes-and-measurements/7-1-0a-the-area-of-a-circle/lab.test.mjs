// The lab "The area of a circle": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const dp = (v, n = 1) => Number(v.toFixed(n));
const sf = (v, n = 3) => Number(v.toPrecision(n));
const { PI, sqrt } = Math;
const area = (r) => PI * r * r;
const round = (r) => 2 * PI * r;

const hand = {
  'work 3': [14.2, Number(((14.2 / 314.2) * 100).toFixed(1))],
  'work 1': (q) => [q.pic[1].r ** 2, dp(3.14 * q.pic[1].r ** 2, 2)],
  'work 2': (q) => [q.pic[1].r, dp(3.142 * q.pic[1].r ** 2, 2)],
  'practice 1': (q) => [sf(area(q.pic[1].r))],
  'practice 2': (q) => [sf(area(q.pic[1].r))],
  'practice 5': (q) => [dp(area(q.pic[1].r)), dp(round(q.pic[1].r))],
  'practice 7': [dp(area(40 / 10))],
  'practice 8': [area(12 / 2) / area(6 / 2)],
  // The choices in words, read and decided one by one.
  'practice 3': 'The diameter was used as the radius',
  'practice 4': 'The circumference',
  'practice 6': '75.4 cm²',
  'practice 9': 'One of 30 cm',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.equal(sf(area(3.4)), 36.3);
  assert.equal(sf(area(3.4 / 2)), 9.08);
  assert.equal(sf(PI * 3.4), 10.7);
  assert.equal(dp(area(4.9)), 75.4);
  assert.ok(2 * area(10) < area(15));
  for (const t of data.slices) assert.ok(t.ok.includes(`${t.r ** 2}π cm²`));
});
