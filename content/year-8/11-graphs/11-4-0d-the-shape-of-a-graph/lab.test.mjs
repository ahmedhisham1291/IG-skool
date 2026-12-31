// The lab "The shape of a graph": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';
import { rises } from '../../../../tooling/labs/graph-check.mjs';

const hand = {
  'work 3': [2 ** 2 - 1, 3 ** 2 - 2 ** 2, 4 ** 2 - 3 ** 2],
  // The choices in words, read and decided one by one.
  'work 1': 'C',
  'work 2': 'B',
  'practice 1': 'C',
  'practice 2': 'Steep, gentle, steep',
  'practice 3': 'The narrow glass',
  'practice 4': 'A straight line',
  'practice 5': 'A',
  'practice 6': 'B',
  'practice 7': 'Wide below, narrow above',
  'practice 8': 'B',
  'practice 9': 'The water was turned off',
  'practice 10': 'B',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  /** How a jar fills, in words. */
  const shape = (w, cups) => {
    const r = rises(w, cups);
    if (new Set(r).size === 1) return 'A straight line';
    return r[0] > r.at(-1) ? 'Steep, then gentle' : 'Gentle, then steep';
  };
  for (const t of data.pour) {
    const right = t.tiles.filter((x) => !x[1]);
    assert.equal(right.length, 1);
    assert.equal(right[0][0], shape(t.w, t.cups), t.q);
  }
  const [low, middle, high] = data.practice[1].pic[1].w.map(([wide]) => 1 / wide);
  assert.ok(low > middle && high > middle);
});
