// The lab "Complementary events": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, isPrime, upTo } from '../../../../tooling/labs/plain-check.mjs';

/** What is left of 1. */
const rest = (...p) => Math.round((1 - p.reduce((a, b) => a + b, 0)) * 1e6) / 1e6;
const EVENTS = {
  even: (n) => n % 2 === 0,
  odd: (n) => n % 2 === 1,
  'less than 3': (n) => n < 3,
  'more than 3': (n) => n > 3,
  prime: isPrime,
  'not prime': (n) => !isPrime(n),
};

const hand = {
  'three 1': [100 - 10 - 25],
  'three 2': [100 - 65],
  'practice 1': [rest(0.18)],
  'practice 2': [100 - 12.5],
  'practice 5': [rest(0.3, 0.25)],
  // Each face of the dice is in exactly one of the two events.
  'practice 6': (t) => {
    const [a, b] = t
      .toLowerCase()
      .split(', ')
      .map((e) => EVENTS[e]);
    return upTo(6).every((n) => a(n) !== b(n));
  },
  'practice 8': [rest(0.2) / 2],
  'practice 9': [100 - 90, 100 - 35],
  // The choices in words, read and decided one by one.
  'three 3': 'When a draw is possible',
  'practice 3': '[[7/10]]',
  'practice 4': '0.07 is 7 hundredths, not 7 tenths',
  'practice 7': '[[1/4]]',
  'practice 10': 'There are other colours too',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.bar) assert.ok(t.want > 0 && t.want < t.cells);
  assert.deepEqual(
    data.bar.map((t) => t.want / t.cells),
    [0.35, 0.15, 3 / 8],
  );
  assert.equal(rest(0.07), 0.93);
  assert.equal(rest(1 / 2, 1 / 4), 1 / 4);
});
