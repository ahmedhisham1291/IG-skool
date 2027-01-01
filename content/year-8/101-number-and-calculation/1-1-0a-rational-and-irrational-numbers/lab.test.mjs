// The lab "Rational and irrational numbers": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const whole = (v) => Math.abs(v - Math.round(v)) < 1e-9;
/** 0 integer, 1 rational, 2 irrational: decided for the numbers of this lab only. */
const kind = (t) => {
  if (t === '0.333…') return 1;
  if (t === 'π') return 2;
  const v = calc(t);
  if (whole(v)) return 0;
  return whole(v * 100) ? 1 : 2;
};

const hand = {
  'work 4': 'There is no such number on the number line',
  'work 1': () => [Math.round(Math.sqrt(1.21) * 100) / 100, Math.sqrt(121)],
  'work 2': [2 * 8, Math.sqrt(2 * 8)],
  'work 3': [5 - 1, 20 - 1],
  'practice 1': (t) => kind(t) === 2,
  'practice 7': [3 * 12, Math.sqrt(3 * 12)],
  'practice 10': () => {
    const all = ['√16', '5.5', '√5', '−√25', '∛64', '√0.25'].map(kind);
    return [all.filter((k) => k === 0).length, all.filter((k) => k === 2).length];
  },
  // The choices in words, read and decided one by one.
  'practice 2': '√125 is a surd, ∛125 is an integer',
  'practice 3': '√3 + 6',
  'practice 4': 'Yes, it is a fraction',
  'practice 5': 'Irrational',
  'practice 6': '√2 and 5 − √2',
  'practice 8': '√5 and √20',
  'practice 9': 'Rational + rational = rational',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.place) for (const [n, place] of t.items) assert.equal(kind(n), place, n);
  const third = data.practice[2];
  third.options.forEach((o, i) => assert.equal(kind(o) === 2, i === third.a, o));
  // Two irrational numbers with the sum 5, and with the product 10.
  const two = (q, make, want) =>
    q.options.forEach((o, i) => {
      const [a, b] = o.split(' and ');
      const right =
        kind(a) === 2 && kind(b) === 2 && Math.abs(make(calc(a), calc(b)) - want) < 1e-9;
      assert.equal(right, i === q.a, o);
    });
  two(data.practice[5], (a, b) => a + b, 5);
  two(data.practice[7], (a, b) => a * b, 10);
  assert.ok(
    data.work[2].eq
      .split('\n')
      .every((l) => Math.abs(calc(l.split(' = ')[0]) - calc(l.split(' = ')[1])) < 1e-9),
  );
  assert.equal(calc('√125') % 1 > 0 && whole(calc('∛125')), true);
});
