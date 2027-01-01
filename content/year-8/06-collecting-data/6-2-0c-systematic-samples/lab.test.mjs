// The lab "Systematic samples": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

/** Start, then the same jump to the end of the list. */
const jumps = (from, k, all) =>
  Array.from({ length: Math.floor((all - from) / k) + 1 }, (_, i) => from + i * k);

const hand = {
  'work 1': [720 / 30, 720 / 30],
  'work 2': jumps(8, 15, 53).slice(1),
  'practice 1': [500 / 20],
  'practice 2': '1 to 12',
  'practice 3': [96 / 6],
  'practice 4': 'Yes, 140 is 7 × 20',
  'practice 5': 'You get only captains',
  'practice 6': 'It goes through the whole list evenly',
  'practice 7': [19 - 4],
  'practice 8': [jumps(3, 50, 350).at(-1)],
  'practice 9': [(1200 / 40) * 5],
  'practice 10': 'The jumps must be 8',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.jump) {
    const k = t.all / t.want;
    assert.ok(Number.isInteger(k) && k !== t.from[0] && k <= 12, t.q);
    for (let from = 1; from <= k; from += 1) assert.equal(jumps(from, k, t.all).length, t.want);
  }
  assert.ok(jumps(5, 20, 200).includes(145));
});
