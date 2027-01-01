// The lab "Lowest common multiples": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, factors, hcf, lcm } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 1': [27 + 9, 24 + 12, lcm(9, 12)],
  'work 2': [2 * 15, 3 * 15],
  'work 3': '56 is a common multiple, but the LCM is 28',
  'work 4': factors(40)
    .filter((x) => x <= 13 - x && lcm(x, 13 - x) === 40)
    .flatMap((x) => [x, 13 - x]),
  'practice 1': [lcm(8, 10)],
  'practice 2': [lcm(9, 21)],
  'practice 3': [lcm(7, 21)],
  'practice 4': [lcm(12, 16)],
  'practice 5': (o) => o % 6 === 0 && o % 8 === 0,
  'practice 6': '12 and 18',
  'practice 7': [lcm(9, 15)],
  'practice 8': [lcm(2, 3, 8)],
  'practice 9': [3 * lcm(4, 5)],
  'practice 10': 'A common factor',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.meet) {
    const n = lcm(t.a, t.b);
    assert.ok(n / t.a <= 9 && n / t.b <= 9 && t.ok.includes(String(n)), t.q);
  }
  for (const [i, o] of data.practice[5].options.entries())
    assert.equal(lcm(...o.split(' and ').map(Number)) === 36, i === data.practice[5].a, o);
  assert.ok(lcm(10, 25) === 50 && hcf(10, 25) === 5 && lcm(4, 14) === 28);
});
