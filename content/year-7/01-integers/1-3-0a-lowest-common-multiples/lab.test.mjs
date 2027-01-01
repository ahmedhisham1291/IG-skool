// The lab "Lowest common multiples": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, lcm } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 1': [27 + 9, 24 + 12, lcm(9, 12)],
  'work 2': [2 * 15, 3 * 15],
  'practice 1': [lcm(8, 10)],
  'practice 2': [lcm(6, 9)],
  'practice 3': [lcm(7, 21)],
  'practice 4': [lcm(12, 16)],
  'practice 5': (o) => o % 4 === 0 && o % 6 === 0,
  'practice 6': '10 and 15',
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
    assert.equal(lcm(...o.split(' and ').map(Number)) === 30, i === data.practice[5].a, o);
  assert.equal(lcm(8, 12), 24);
});
