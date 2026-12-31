// The lab "Using a known product": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc, holdsAt } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 2': [260 * 34],
  'work 3': [Math.round(88.4 / 3.4)],
  'practice 2': [(234 * 56) / 1000],
  'practice 3': [(125 * 32) / 1000],
  'practice 4': (t) => Math.abs(calc(t) - 0.72) < 1e-12,
  'practice 6': [(36 * 14) / 100],
  'practice 9': [(315 * 24) / 100],
  // The choices in words, read and decided one by one.
  'practice 1': '0.028',
  'practice 5': 'Less',
  'practice 8': '−4.08',
  'practice 10': '5.8 × 0.37 = 21.46',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.point) {
    const digits = (n) => String(n).replace('.', '').replace(/^0+/, '');
    const known = Number(digits(t.a)) * Number(digits(t.b));
    assert.ok(t.q.includes(`${digits(t.a)} × ${digits(t.b)} = ${known}`), t.q);
    assert.ok(t.q.includes(`get ${t.a} × ${t.b}.`), t.q);
  }
  // The products that a question says it knows are true.
  for (const q of [...data.work, ...data.practice])
    for (const [known] of q.q.matchAll(/−?\d+ × \d+ = −?[\d ]+\d/g))
      assert.ok(holdsAt(known), known);
  const right = (q, sum) =>
    q.options.forEach((o, i) =>
      assert.equal(Math.abs(calc(o) - calc(sum)) < 1e-9, i === q.a, `${sum}: ${o}`),
    );
  right(data.practice[0], '0.4 × 0.07');
  right(data.practice[7], '−1.7 × 2.4');
  data.practice[9].options.forEach((o, i) => assert.equal(holdsAt(o), i !== data.practice[9].a, o));
  assert.ok(6.3 * 0.48 < 6.3);
});
