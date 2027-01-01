// The lab "Tests for divisibility": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, sum } from '../../../../tooling/labs/plain-check.mjs';

const digits = (n) => sum([...String(n)].map(Number));
const tens = Array.from({ length: 10 }, (_, i) => i);
/** Every number that uses each digit once. */
const orders = (list, start = 0) =>
  list.length ? list.flatMap((x, i) => orders(list.toSpliced(i, 1), start * 10 + x)) : [start];

const hand = {
  'work 1': [digits(4785), digits(4785) % 9],
  'work 2': '4 and 8',
  'work 3': [131 - 2 * 6, 119 / 7],
  'practice 1': (o) => o % 5 === 0,
  'practice 2': (o) => o % 3 === 0,
  'practice 3': [Math.max(...orders([3, 5, 6, 8]).filter((n) => n % 5 === 0))],
  'practice 4': tens.filter((x) => Number(`52${x}7`) % 9 === 0),
  'practice 5': tens.filter((x) => Number(`4${x}96`) % 11 === 0),
  'practice 6': 'Yes: 8 + 4 = 12 and 1 + 0 = 1, and 12 − 1 = 11',
  'practice 7': (o) => Number(`73${o}`) % 6 === 0,
  'practice 8': (o) => [36, 108, 180].every((n) => n % o === 0),
  'practice 9': [2346 % 9],
  'practice 10': '24 does not go into 36: 4 and 6 share the factor 2',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.test) {
    assert.ok(t.q.includes(String(t.n)), t.q);
    assert.ok(t.by.some((b) => t.n % b === 0) && t.by.some((b) => t.n % b !== 0), t.q);
  }
  assert.ok(9176 % 4 === 0 && 9176 % 8 === 0 && 8140 % 11 === 0 && 36 % 24 !== 0 && 1316 % 7 === 0);
});
