// The lab "Powers of 10": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab, slotsOf } from '../../../../tooling/labs/plain-check.mjs';

const near = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
const hand = {
  'work 1': [10 ** 2, 10 ** 3, 10 ** 5],
  'work 2': [10 ** 3, 38 * 10 ** 3],
  'work 3': [7300 / 100, 7300 / 10000],
  'work 4': [8 * 10 ** 5, 8 * 10 ** 2],
  'practice 1': 'One hundred million',
  'practice 2': ['000000000'.length],
  'practice 3': [60400, 60400 + 600],
  'practice 4': [92 / 100],
  'practice 5': [Math.round(Math.log10(51000 / 0.51))],
  'practice 6': [0.47 * 1000],
  'practice 7': (o) => near(calc(o), 640),
  'practice 8': [2.7 * 10 ** 6, 450000 / 10 ** 6],
  'practice 9': '8.1 × 10^{4}',
  'practice 10': '4.5 × 10^{3}',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.move) {
    const end = calc(/^Work out (.+?)\.$/.exec(t.q)[1]);
    const way = t.op === '×' ? t.k : -t.k;
    assert.ok(near(end, Number(t.n) * 10 ** way), t.q);
    // Every digit stays inside the drawn table.
    for (const v of [Number(t.n), end]) {
      assert.ok(v < 10 ** (t.hi + 1), t.q);
      assert.ok(near(Math.round(v * 10 ** -t.lo), v * 10 ** -t.lo), t.q);
    }
  }
  const values = data.practice[8].options.map((o) => calc(o));
  assert.equal(Math.max(...values), values[data.practice[8].a]);
  assert.ok(near(calc('6.04 × 10^{4} + 600'), slotsOf(data.practice[2])[1]));
  // Zeros at the end work for whole numbers only.
  data.practice[9].options.forEach((o, i) => {
    const n = o.split(' ')[0];
    assert.equal(near(Number(`${n}000`), calc(o)), i !== data.practice[9].a, o);
  });
});
