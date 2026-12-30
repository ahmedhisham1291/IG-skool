// The lab "Sharing in the same ratio": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, hcf, sum } from '../../../../tooling/labs/plain-check.mjs';

/** A ratio in its simplest form, from numbers with up to three decimal places. */
const simplest = (...r) => {
  const w = r.map((v) => Math.round(v * 1000));
  const h = w.reduce((a, b) => hcf(a, b));
  return w.map((v) => v / h);
};
const share = (total, ...r) => r.map((v) => (total * v) / sum(r));

const hand = {
  'work 1': simplest(12000, 18000, 30000),
  'work 2': [share(80000, 2, 3, 5)[2]],
  'work 3': [40000 - 30000],
  'practice 1': [share(500, 6, 10, 4, 5)[1]],
  'practice 2': [share(4800, 5, 7, 9, 11)[3]],
  'practice 3': [share(180, 2, 5, 8)[0], share(180, 7, 10, 13)[0]],
  'practice 4': simplest(15, 65, 130 - 15 - 65),
  'practice 5': [share(208000, 3, 13, 10)[2] - 50000],
  'practice 6': share(2400, 1200, 900, 1500),
  // The choices in words, read and decided one by one.
  'practice 7': 'The second one',
  'practice 8': 'No, it is 3 : 4',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const lost = share(2400, 1200, 900, 1500).map((v, i) => [1200, 900, 1500][i] - v);
  assert.deepEqual(lost, [400, 300, 500]);
  assert.deepEqual(simplest(4 + 2, 6 + 2), [3, 4]);
  for (const t of data.fair) {
    const each = share(t.get, ...t.gave).map((v, i) => v / t.gave[i]);
    assert.equal(new Set(each).size, 1);
    assert.ok(t.ok.includes(String(each[0])));
  }
});
