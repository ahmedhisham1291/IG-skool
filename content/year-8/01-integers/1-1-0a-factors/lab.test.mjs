// The lab "Factors": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, factors, upTo } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'list 1': (t) => 20 % t === 0,
  'list 2': (t) => 25 % t === 0,
  'list 3': (t) => 42 % t === 0,
  'gaps 1': (t) => 40 % t === 0 && ![40, 20, 10, 5].includes(Number(t)),
  'gaps 2': factors(45).filter((d) => ![1, 3, 9, 45].includes(d)),
  'gaps 3': [factors(36).length],
  'practice 1': (t) => 15 % t === 0,
  'practice 3': (t) => 56 % t === 0,
  'practice 4': [factors(24).length],
  'practice 5': [factors(64).length],
  'practice 6': (t) => t % 9 === 0,
  'practice 7': [factors(75).at(-2)],
  'practice 8': 'Yes, it is complete',
  'practice 9': [upTo(50).find((n) => factors(n).length === 3)],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.deepEqual(factors(60), [1, 2, 3, 4, 5, 6, 10, 12, 15, 20, 30, 60]);
  // The rows step: how many rectangles each number makes.
  assert.deepEqual(
    data.numbers.map((n) => factors(n).filter((d) => d * d <= n).length),
    [3, 3, 3],
  );
});
