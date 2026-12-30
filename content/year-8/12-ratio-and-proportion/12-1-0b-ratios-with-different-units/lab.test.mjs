// The lab "Ratios with different units": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, hcf } from '../../../../tooling/labs/plain-check.mjs';

/** A ratio in its simplest form, from numbers with up to three decimal places. */
const simplest = (...r) => {
  const w = r.map((v) => Math.round(v * 1000));
  const h = w.reduce((a, b) => hcf(a, b));
  return w.map((v) => v / h);
};

const hand = {
  'work 1': [1.25 * 1000, ...simplest(1250, 500)],
  'work 2': simplest(600, 1200, 90),
  'practice 1': simplest(750, 2000),
  'practice 2': simplest(140, 80),
  'practice 4': simplest(30 * 60, 2 * 60, 40),
  'practice 5': simplest(560, 64, 800),
  'practice 7': simplest(50, 90, 80),
  'practice 8': [480 / 2, 1500 / 5],
  'practice 9': [45 / 18, 36 / 12],
  // The choices in words, read and decided one by one.
  'practice 3': 'The units are different',
  'practice 6': 'Mona',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.deepEqual(simplest(400, 1000), [2, 5]);
  assert.deepEqual(simplest(350, 450, 1300), [7, 9, 26]);
  assert.deepEqual(simplest(240, 300), [4, 5]);
  for (const t of data.same) {
    // Every unit writes the same ratio; only the best one has whole numbers.
    const all = t.units.map((u) => simplest(...u[1]).join(' : '));
    assert.equal(new Set(all).size, 1, t.q);
    t.units.forEach((u, i) => assert.equal(u[1].every(Number.isInteger), i === t.best));
    assert.ok(t.ok.includes(all[0]), t.ok);
  }
});
