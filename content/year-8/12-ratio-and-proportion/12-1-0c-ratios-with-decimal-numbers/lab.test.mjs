// The lab "Ratios with decimal numbers": every answer is worked out again here (docs/adr/0156).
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
  'work 1': simplest(2.8, 2.1),
  'work 2': simplest(0.5, 3),
  'one 1': [14 / 4],
  'one 2': [4 / 10],
  'practice 1': simplest(0.9, 3.6),
  'practice 2': simplest(3.5, 8),
  'practice 3': simplest(0.06, 0.4, 2),
  'practice 5': [25 / 5],
  'practice 6': [30 / 240],
  'practice 7': [Number((7.1 / 5).toFixed(1))],
  'practice 8': [Math.round(9 * 1.4 * 10) / 10],
  // The choices in words, read and decided one by one.
  'practice 4': 'Only one number was multiplied',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  data.make.forEach(reaches);
  assert.deepEqual(simplest(0.7, 5), [7, 50]);
  assert.ok(Math.abs(Math.hypot(5, 5) - 7.1) < 0.05, 'the measured diagonal is a true one');
});
