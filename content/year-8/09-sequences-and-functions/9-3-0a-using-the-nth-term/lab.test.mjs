// The lab "Using the nth term": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 1': [1, 2, 3].map((n) => 8 * n - 5),
  'work 2': [5, 10].map((n) => 30 - 4 * n),
  'practice 1': [3 * 1 + 8],
  'practice 2': [9 * 10 - 2],
  'practice 3': [6 * 2 + 5 - (6 * 1 + 5)],
  'practice 4': [2 * 15 + 7],
  'practice 5': '4, 10, 16, 22',
  'practice 6': [25 - 6 * 7],
  'practice 7': [12 / 3 + 5],
  'practice 8': [8 * 100 + 3 - (8 * 99 + 3)],
  'practice 9': 'Every term of B is 2 more',
  'practice 10': [[...Array(40).keys()].find((n) => n && 7 * n + 2 > 100)],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.value) {
    const n = (t.want - t.b) / t.a;
    assert.ok(Number.isInteger(n) && n > 0 && n !== t.start, t.q);
    for (let k = Math.min(n, t.start); k <= Math.max(n, t.start); k += 1)
      for (const x of [t.a * k, t.a * k + t.b]) assert.ok(x >= t.from && x <= t.to, `${t.q} ${k}`);
  }
});
