// The lab "Inverse functions": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 1': [37 - 9, (37 - 9) / 4],
  'work 2': [5, 3],
  'practice 1': [63 / 7],
  'practice 2': [(25 - 4) / 3],
  'practice 3': [27 / 3 - 4],
  'practice 4': [(4 + 6) * 2],
  'practice 5': '*x* = *y* + 13',
  'practice 6': '*x* = (*y* − 2) ÷ 5',
  'practice 7': [42 / 6 + 1],
  'practice 8': [(5 - 11) / 2],
  'practice 9': [(16 - 7) * 5],
  'practice 10': '*x* = 10 − *y*',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const sign = { add: (v, n) => v + n, mul: (v, n) => v * n, div: (v, n) => v / n };
  const ends = data.back.map((t) => {
    let v = t.first;
    for (let i = 0; i < t.times; i += 1) for (const [, kind, n] of t.ops) v = sign[kind](v, n);
    return v;
  });
  assert.deepEqual(ends, [7, 11, -6]);
  // Forward again: the outputs of the three machines.
  assert.deepEqual([7 * 5 - 3, (11 - 6) * 2, -6 / 3 + 8], [32, 10, 6]);
  for (const x of [1, 4, 10]) assert.equal((3 * x - 5 + 5) / 3, x);
  for (const t of data.undo) for (const [, group] of t.items) assert.ok(t.groups[group], t.q);
});
