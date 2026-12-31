// The lab "Multiplying decimals": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc, proved } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'practice 2': proved,
  'practice 3': proved,
  'practice 4': proved,
  'work 3': [8 * 5, 2 + 1, 0.04],
  'practice 5': (t) => Math.abs(calc(t) - 0.012) < 1e-12,
  'practice 6': [0.6 * 30],
  'practice 8': [(85 * 36) / 100],
  'practice 10': [(-5 * 18) / 10 + 32],
  // The choices in words, read and decided one by one.
  'practice 1': '÷ 100 and × 6',
  'practice 7': 'No, it is about 2.4',
  'practice 9': '−20 × 0.3',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.point) {
    const digits = (n) => String(n).replace('.', '').replace(/^0+/, '');
    const known = Number(digits(t.a)) * Number(digits(t.b));
    assert.ok(t.q.includes(`${digits(t.a)} × ${digits(t.b)} = ${known}`), t.q);
    assert.ok(t.q.includes(`get ${t.a} × ${t.b}.`), t.q);
  }
  assert.ok(Math.abs(calc('0.08 × 0.5') - 0.04) < 1e-12);
  const small = data.practice[8];
  const values = small.options.map(calc);
  assert.equal(values.indexOf(Math.min(...values)), small.a);
});
