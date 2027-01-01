// The lab "Function machines": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 3': [2 * 4 - 3, 2 * -1 - 3, (9 + 3) / 2],
  'work 1': [3, 0, 10].map((x) => x * 5 + 2),
  'work 2': [2, 9].map((x) => 3 * x - 7),
  'practice 1': [(4 + 6) * 2],
  'practice 2': [48 / 6 - 2],
  'practice 3': '*y* = 8*x* + 3',
  'practice 4': '*y* = 8(*x* + 3)',
  'practice 5': [4 * -3 + 7],
  'practice 6': [10 - 3.5],
  'practice 7': [[...Array(30).keys()].find((x) => x * 2 - 5 === x)],
  'practice 8': [11 / 2 + 4],
  'practice 9': 'B always gives 4 more',
  'practice 10': '3 → 5 and 3 → 8',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const sign = { add: (v, n) => v + n, mul: (v, n) => v * n, div: (v, n) => v / n };
  const ends = data.run.map((t) => {
    let v = t.first;
    for (let i = 0; i < t.times; i += 1) for (const [, kind, n] of t.ops) v = sign[kind](v, n);
    return v;
  });
  assert.deepEqual(ends, [7 * 4 - 9, (7 - 9) * 4, (18 / 3 + 5) * 2]);
  for (const x of [1, 10, -4]) assert.equal((x + 2) * 3 - (x * 3 + 2), 4);
  for (const t of data.match) for (const [, group] of t.items) assert.ok(t.groups[group], t.q);
});
