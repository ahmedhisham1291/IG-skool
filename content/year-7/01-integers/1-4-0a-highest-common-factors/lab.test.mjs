// The lab "Highest common factors": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, factors, hcf } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 1': [18 / 3, 30 / 3, hcf(18, 30)],
  'work 2': [hcf(24, 40), 24 / hcf(24, 40), 40 / hcf(24, 40)],
  'practice 1': [factors(24).length],
  'practice 2': [hcf(20, 32)],
  'practice 3': [hcf(27, 45)],
  'practice 4': [hcf(13, 39)],
  'practice 5': [hcf(48, 60)],
  'practice 6': (o) => 30 % o === 0 && 45 % o === 0,
  'practice 7': '8 and 15',
  'practice 8': [hcf(36, 54)],
  'practice 9': [hcf(24, 32, 56)],
  'practice 10': 'A factor of 16 cannot be larger than 16',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.pair)
    assert.ok(
      factors(t.n).every((x) => t.ok.includes(String(x))),
      t.q,
    );
  for (const t of data.common) assert.ok(t.ok.includes(`HCF is ${hcf(t.a, t.b)}`), t.q);
  for (const [i, o] of data.practice[6].options.entries())
    assert.equal(hcf(...o.split(' and ').map(Number)) === 1, i === data.practice[6].a, o);
  assert.equal(hcf(16, 24), 8);
});
