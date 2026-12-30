// The lab "Prime numbers": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, factors, isPrime, upTo } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'test 2': '2, 3, 5 and 7',
  'test 3': 'Yes',
  'practice 1': (t) => isPrime(Number(t)),
  'practice 2': [factors(31).length],
  'practice 3': 'Because it has only one factor',
  'practice 4': [upTo(60, 32).find(isPrime)],
  'practice 6': (t) => isPrime(Number(t)),
  'practice 8': 'No, 13 divides it',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.ok(isPrime(97) && 11 * 11 > 97 && 7 * 7 < 97);
  assert.equal(97 % 3, 1);
  assert.equal(97 % 7, 6);
  assert.equal(221, 13 * 17);
  assert.ok(isPrime(2) && isPrime(23));
  // Only one pair of primes adds to 25.
  assert.deepEqual(
    upTo(12).filter((p) => isPrime(p) && isPrime(25 - p)),
    [2],
  );
  assert.deepEqual(data.dots.map(isPrime), [true, false, true, false]);
  const left = upTo(data.top).filter((n) => n > 1 && [2, 3, 5].every((k) => n === k || n % k));
  assert.deepEqual(left, upTo(data.top).filter(isPrime));
  assert.equal(left.length, 15);
});
