// The lab "Ordering fractions": every answer is worked out again here, with exact fractions (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { equal, hcf, solve, trueLines } from '../../../../tooling/labs/fraction-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

/** The value of a fraction that may have a minus, as a number. */
const value = (text) => {
  const [n, d] = solve(text.replace('−', ''));
  return (text.startsWith('−') ? -n : n) / d;
};

const hand = {
  'work 3': [(17 * 100) / 20, (22 * 100) / 25],
  'work 1': [(3 * 20) / 4, (7 * 20) / 10],
  'work 2': [(4 * 30) / 5, (5 * 30) / 6],
  'practice 1': '[[5/7]]',
  'practice 2': '[[1/3]]',
  'practice 3': '−[[1/4]]',
  'practice 4': (o) => value(o) > 0.5,
  'practice 5': [(9 * 15) / hcf(9, 15)],
  'practice 6': '−[[2/3]], −[[3/5]], [[1/6]], [[1/5]]',
  'practice 7': '[[5/8]]',
  'practice 8': '[[11/12]]',
  'practice 9': '−1[[1/3]]',
  'practice 10': [
    1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23,
  ].filter((n) => n / 24 > 5 / 8 && n / 24 < 3 / 4),
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  // Every sum in a hint or an ending is true.
  trueLines([...data.work, ...data.practice].flatMap((q) => [q.hint, q.ok]));
  for (const t of data.rank)
    for (const [n, d] of t.cards) {
      assert.ok(Number.isInteger(t.over / d), t.q);
      assert.ok(n / d > t.ends[0] && n / d < t.ends[1], t.q);
    }
  const chosen = (k) => data.practice[k].options[data.practice[k].a];
  const values = (k) => data.practice[k].options.filter((o) => !/equal/.test(o)).map(value);
  for (const k of [0, 7]) assert.equal(value(chosen(k)), Math.max(...values(k)));
  for (const k of [1, 2, 8]) assert.equal(value(chosen(k)), Math.min(...values(k)));
  for (const o of data.practice[5].options) {
    const list = o.split(', ').map(value);
    const up = list.every((v, i) => !i || v > list[i - 1]);
    assert.equal(up, o === chosen(5), o);
  }
  for (const o of data.practice[6].options)
    assert.equal(value(o) > 1 / 2 && value(o) < 3 / 4, o === chosen(6), o);
});
