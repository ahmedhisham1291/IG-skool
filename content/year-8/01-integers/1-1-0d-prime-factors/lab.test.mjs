// The lab "Prime factors": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, isPrime, upTo } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'squares 2': '2^{4} × 3^{2} × 5^{2}',
  'squares 3': [Math.sqrt(2 ** 4 * 3 ** 2 * 5 ** 2)],
  'practice 3': '39 is not prime',
  'practice 5': '101 is already prime',
  'practice 7': [105 * upTo(20, 8).find(isPrime)],
  'practice 9': [upTo(400).find((n) => Math.sqrt(2 ** 3 * 3 ** 2 * 5 * n) % 1 === 0)],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.equal(2 * 2 * 39, 156);
  assert.equal(156, 2 ** 2 * 3 * 13);
  assert.ok(isPrime(101) && isPrime(17) && isPrime(23));
  assert.equal(2 ** 4 * 3 ** 2 * 5 ** 2, 3600);
  assert.deepEqual(data.trees, [60, 60, 84]);
  assert.equal(2 ** 2 * 3 * 5, 60);
  assert.equal(2 ** 2 * 3 * 7, 84);
});
