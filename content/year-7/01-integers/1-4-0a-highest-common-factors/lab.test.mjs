// The lab "Highest common factors": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, factors, hcf, lcm } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 1': [18 / 3, 30 / 3, hcf(18, 30)],
  'work 2': [hcf(24, 40), 24 / hcf(24, 40), 40 / hcf(24, 40)],
  'work 3': [hcf(6, 21), lcm(6, 21), 6 * 21],
  'work 4': [(5 * 60) / 15],
  'practice 1': [factors(56).length],
  'practice 2': [hcf(20, 32)],
  'practice 3': [hcf(28, 70)],
  'practice 4': [hcf(13, 39)],
  'practice 5': [hcf(48, 60)],
  'practice 6': (o) => hcf(12, Number(o)) === 6,
  'practice 7': [hcf(14, 15), lcm(14, 15)],
  'practice 8': [hcf(36, 54)],
  'practice 9': [hcf(24, 32, 56)],
  'practice 10': 'A factor of 18 cannot be larger than 18',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.pair)
    assert.ok(
      factors(t.n).every((x) => t.ok.includes(String(x))),
      t.q,
    );
  for (const t of data.common) assert.ok(t.ok.includes(`HCF is ${hcf(t.a, t.b)}`), t.q);
  assert.ok(hcf(18, 45) === 9 && hcf(15, 20) === 5 && lcm(15, 20) === 60);
});
