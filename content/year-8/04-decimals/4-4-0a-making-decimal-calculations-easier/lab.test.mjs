// The lab "Making decimal calculations easier": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc, proved } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'practice 1': proved,
  'practice 2': proved,
  'practice 3': proved,
  'practice 4': proved,
  'practice 5': [(76 * 9) / 100],
  'practice 6': [(4 * 199) / 100],
  'practice 7': [42 / 6],
  'practice 8': [(240 * 15) / 100],
  'practice 9': [204 / 4],
  // The choices in words, read and decided one by one.
  'practice 10': '25 × 0.4',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.pairs) {
    const pairs = [
      [0, 1],
      [0, 2],
      [1, 2],
    ].map(([i, j]) => Number((t.list[i] * t.list[j]).toPrecision(12)));
    assert.equal(pairs.filter((p) => p === t.easy).length, 1, t.q);
  }
  const start = data.practice[9];
  start.options.forEach((o, i) => assert.equal(Math.abs(calc(o) - 10) < 1e-9, i === start.a, o));
});
