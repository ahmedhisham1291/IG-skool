// The lab "The circumference formula": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const PI = 3.14;
const round = (x, places = 6) => Math.round(x * 10 ** places) / 10 ** places;
const across = (q) => 2 * q.pic[1].r;

const hand = {
  'work 1': (q) => [across(q), round(PI * across(q))],
  'work 2': (q) => [across(q), round(PI * across(q))],
  'practice 1': (q) => [across(q)],
  'practice 2': (q) => [across(q)],
  'practice 3': (q) => [round(PI * across(q))],
  'practice 4': (q) => [round(PI * across(q))],
  'practice 5': (q) => [round((22 * across(q)) / 7)],
  'practice 6': 'Nour used the radius as the diameter',
  'practice 7': [round(PI * 0.6), round(PI * 0.6 * 50)],
  'practice 8': 'Round the square',
  'practice 9': '2π cm, for every circle',
  'practice 10': [34 - 30],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.size) {
    const v = t.from === 'd' ? t.want : t.want / 2;
    assert.ok(Number.isInteger(v) && v >= 1 && v <= t.max && v !== t.v, t.q);
    assert.ok(t.q.includes(`${t.want}π cm`), t.q);
  }
  assert.ok(4 * 24 > PI * 30 && 4 * 24 > Math.PI * 30);
});
