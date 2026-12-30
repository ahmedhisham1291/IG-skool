// The lab "Simplifying ratios": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, hcf } from '../../../../tooling/labs/plain-check.mjs';

/** A ratio in its simplest form, from numbers with up to three decimal places. */
const simplest = (...r) => {
  const w = r.map((v) => Math.round(v * 1000));
  const h = w.reduce((a, b) => hcf(a, b));
  return w.map((v) => v / h);
};
/** The buttons of the first step lead to the end, and the end is the simplest form. */
const reaches = (t) => {
  assert.deepEqual(simplest(...t.r), t.end);
  let now = t.r.map((v) => Math.round(v * 1000) / 1000);
  while (!now.every(Number.isInteger)) {
    assert.ok(t.ten, t.q);
    now = now.map((v) => Math.round(v * 10000) / 1000);
  }
  for (const k of t.ops) while (now.every((v) => v % k === 0)) now = now.map((v) => v / k);
  assert.deepEqual(now, t.end);
};

const hand = {
  'work 1': simplest(15, 35),
  'work 2': simplest(48, 36),
  'work 3': simplest(18, 12, 30),
  'practice 1': simplest(6, 24),
  'practice 2': simplest(500, 20),
  'practice 4': simplest(24, 32, 8),
  'practice 6': simplest(20, 12),
  'practice 7': (t) => String(simplest(...t.split(' : ').map(Number))) === '3,4',
  'practice 8': [(5 * 40) / 8],
  // The choices in words, read and decided one by one.
  'practice 3': 'Yes',
  'practice 5': 'All three numbers need the same division',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  data.make.forEach(reaches);
  assert.equal(hcf(9, 16), 1);
  assert.deepEqual(simplest(8, 12, 6), [4, 6, 3]);
});
