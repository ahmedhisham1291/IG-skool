// The lab "Tests for divisibility": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, sum } from '../../../../tooling/labs/plain-check.mjs';

const digits = (n) => sum([...String(n)].map(Number));
const tens = Array.from({ length: 10 }, (_, i) => i);

const hand = {
  'work 1': [digits(4785), digits(4785) % 9],
  'work 2': '4 and 8',
  'practice 1': (o) => o % 5 === 0,
  'practice 2': (o) => o % 3 === 0,
  'practice 3': '3516',
  'practice 4': tens.filter((x) => Number(`52${x}7`) % 9 === 0),
  'practice 5': '7314',
  'practice 6': 'Yes: 8 + 4 = 12 and 1 + 0 = 1, and 12 − 1 = 11',
  'practice 7': [Math.max(...tens.filter((x) => Number(`41${x}`) % 6 === 0))],
  'practice 8': (o) => [30, 70, 110].every((n) => n % o === 0),
  'practice 9': [2346 % 9],
  'practice 10': '24 does not go into 36: 4 and 6 share the factor 2',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const only = (q, by) =>
    q.options.forEach((o, i) => assert.equal(o % by === 0, i === q.a, `${o} ÷ ${by}`));
  only(data.practice[2], 4);
  only(data.practice[4], 6);
  for (const t of data.test) {
    assert.ok(t.q.includes(String(t.n)), t.q);
    assert.ok(t.by.some((b) => t.n % b === 0) && t.by.some((b) => t.n % b !== 0), t.q);
  }
  assert.ok(9176 % 4 === 0 && 9176 % 8 === 0 && 8140 % 11 === 0 && 36 % 24 !== 0);
});
