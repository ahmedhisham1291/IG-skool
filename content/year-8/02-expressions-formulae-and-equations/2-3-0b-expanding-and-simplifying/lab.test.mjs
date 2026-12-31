// The lab "Expanding and simplifying": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc, filled, onlyOne, proved, same } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 1': proved,
  'work 2': proved,
  'practice 1': proved,
  'practice 2': proved,
  'practice 3': proved,
  'practice 5': proved,
  'practice 6': proved,
  'practice 9': (q) => {
    assert.ok(same(filled(q)[0], '5(*x* + 2) + 3(2*x* − 1)'));
    return [5 + 6, 10 - 3];
  },
  'practice 10': [calc('4(*x* + 3) − *x*', { x: 2 }), calc('3*x* + 12', { x: 2 })],
  // The choices in words, read and decided one by one.
  'work 3': '−3*x* + 15',
  'practice 4': '−6*a*',
  'practice 7': 'No, none of them are alike',
  'practice 8': '6*q* + 7*pq* − *p*',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.sums) {
    const [, before] = /^This is (.+), expanded/.exec(t.q);
    const sum = t.terms.map(([k, n]) => `(${n})${k && ` × ${k}`}`).join(' + ');
    assert.ok(same(before, sum.replaceAll('-', '−')), t.q);
  }
  onlyOne(data.work[2], '−3(*x* − 5)');
  onlyOne(data.practice[3], '3(*a* + 5) − 3(3*a* + 5)');
  onlyOne(data.practice[7], '2*q*(3 + *p*) + *p*(5*q* − 1)');
});
