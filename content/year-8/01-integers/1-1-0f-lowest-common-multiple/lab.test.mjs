// The lab "Lowest common multiple": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, factors, hcf, lcm } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'primes 1': [lcm(12, 18)],
  'primes 2': [lcm(30, 42)],
  'primes 3': [4, 3],
  'practice 1': [lcm(8, 12)],
  'practice 2': [lcm(7, 9)],
  'practice 3': [lcm(6, 24)],
  'practice 4': [lcm(45, 75)],
  'practice 5': [lcm(90, 84)],
  'practice 6': [lcm(12, 20)],
  'practice 7': [lcm(4, 6, 10)],
  'practice 8': 'The HCF is 1, the LCM is 144',
  'practice 9': [12, 20],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.equal(lcm(2 ** 2 * 3 ** 3, 2 ** 4 * 3), 2 ** 4 * 3 ** 3);
  assert.deepEqual([hcf(16, 9), lcm(16, 9)], [1, 144]);
  // Only one pair without the number 4 has HCF 4 and LCM 60.
  const pairs = factors(60).flatMap((a) =>
    factors(60)
      .filter((b) => a < b && a !== 4 && hcf(a, b) === 4 && lcm(a, b) === 60)
      .map((b) => [a, b]),
  );
  assert.deepEqual(pairs, [[12, 20]]);
  assert.deepEqual(
    data.jumps.map((j) => lcm(...j.by)),
    [12, 18, 15],
  );
});
