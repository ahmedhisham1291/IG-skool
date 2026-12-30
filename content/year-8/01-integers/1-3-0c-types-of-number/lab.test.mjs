// The lab "Types of number": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, upTo, value } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'sort 1': 'Natural numbers',
  'sort 2': 'Integers, but not natural',
  'sort 3': 'Rational, but not integers',
  'sort 4': 'Natural numbers',
  'write 1': [5 * 1],
  'write 2': [Math.round(-0.7 * 10)],
  'write 3': [3.25 * 4],
  'practice 1': (t) => Number.isInteger(value(t)) && value(t) >= 0,
  'practice 2': (t) => Number.isInteger(value(t)),
  'practice 3': () => true,
  'practice 4': 'It is an integer and rational',
  'practice 5': 'Every rational number is an integer',
  'practice 6': [0, -1],
  'practice 7': 'Integer, but not natural',
  'practice 8': 'Yes, it is [[1/3]]',
  'practice 9': [upTo(9, -9).filter((n) => n > -2.5 && n < 3.5).length],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.equal(value('[[12/3]]'), 4);
  assert.equal(value('18 ÷ −6'), -3);
  assert.equal(data.sort.length, 4);
});
