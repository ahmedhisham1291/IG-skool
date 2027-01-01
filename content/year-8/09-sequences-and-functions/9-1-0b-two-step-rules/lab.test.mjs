// The lab "Two-step rules": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const round = (x, places = 6) => Math.round(x * 10 ** places) / 10 ** places;
/** The first terms of a sequence: a first term and what happens to get the next one. */
const terms = (first, next, many) => {
  const list = [first];
  while (list.length < many) list.push(round(next(list.at(-1))));
  return list;
};

const hand = {
  'work 1': terms(3, (x) => (x - 1) * 4, 4).slice(1),
  'work 2': [2 * 3, 11 - 2 * 3],
  'practice 1': terms(1, (x) => x * 2 + 5, 3).slice(1),
  'practice 2': [terms(20, (x) => x / 2 + 2, 3)[2]],
  'practice 3': [(6 + 4) * 2],
  'practice 4': 'Multiply by 3, then add 1',
  'practice 5': 'Ali: always 3. Mona: larger and larger',
  'practice 6': [(30 - 2) / 4],
  'practice 7': [9 * 2 - 14],
  'practice 8': [terms(12, (x) => x / 2 - 4, 3)[2]],
  'practice 9': [terms(0.5, (x) => x * 10 + 1, 3)[2]],
  'practice 10': [terms(2, (x) => x * 4 - 3, 9).filter((x) => x < 150).length],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const sign = { add: (v, n) => v + n, mul: (v, n) => v * n, div: (v, n) => v / n };
  const ends = data.rule.map((t) => {
    let v = t.first;
    for (let i = 0; i < t.times; i += 1) for (const [, kind, n] of t.ops) v = sign[kind](v, n);
    return v;
  });
  assert.deepEqual(ends, [53, 74, 5]);
  assert.deepEqual(
    terms(2, (x) => x * 3 + 5, 4),
    [2, 11, 38, 119],
  );
  assert.deepEqual(
    terms(1, (x) => x * 3 + 1, 4),
    [1, 4, 13, 40],
  );
  assert.deepEqual(
    terms(9, (x) => x * 2 - 4, 4),
    [9, 14, 24, 44],
  );
  const same = (x) => x * 4 - 9;
  assert.deepEqual(
    [terms(3, same, 3), terms(4, same, 3)],
    [
      [3, 3, 3],
      [4, 7, 19],
    ],
  );
});
