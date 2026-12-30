// The lab "Multiples": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, factors, lcm, upTo } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'grid 1': (t) => t % 8 === 0,
  'grid 2': (t) => t % 7 === 0,
  'grid 3': (t) => t % 6 === 0 && t % 8 === 0,
  'test 1': 'Yes: 91 ÷ 7 = 13',
  'test 2': [100 % 6],
  'test 3': [upTo(200, 101).find((n) => n % 7 === 0)],
  'practice 1': [9, 18, 27, 36],
  'practice 2': (t) => t % 4 === 0,
  'practice 3': [15 * 12],
  'practice 4': factors(12).filter((n) => n % 12 === 0),
  'practice 5': [upTo(99).findLast((n) => n % 8 === 0)],
  'practice 6': (t) => t % 4 === 0 && t % 10 === 0,
  'practice 7': 'They wrote the factors of 6',
  'practice 8': upTo(69, 51).filter((n) => n % 3 === 0 && n % 5 === 0),
  'practice 9': (t) => (2 * 7 * 13) % t === 0,
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.equal(91 / 7, 13);
  assert.equal(lcm(6, 8), 24);
  assert.deepEqual(
    data.jumps.map((j) => j.to % j.by === 0),
    [true, true, false],
  );
  for (const j of data.jumps) assert.ok(j.max % j.by === 0 && j.max > j.to);
});
