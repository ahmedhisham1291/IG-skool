// The lab "Order of operations in expressions": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc, onlyOne, proved, same } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'practice 5': proved,
  'practice 6': proved,
  'practice 7': proved,
  'practice 9': [(6 + 10) / 2, 6 + 10 / 2],
  // The choices in words, read and decided one by one.
  'practice 1': '8(*n* + 3)',
  'practice 2': '3(*n* − 8)',
  'practice 3': '[[*n* + 4/5]]',
  'practice 4': 'Divide by 6, then subtract 8',
  'practice 8': '8([[*y*/4]] + 3)',
  'practice 10': 'Never',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.chain) {
    // Each step is done to all that came before it.
    let now = `*${t.letter}*`;
    t.way.forEach((o, i) => {
      now = `(${now}) ${t.ops[o]}`;
      assert.ok(same(now, t.see[i]), `${t.q}: ${t.see[i]}`);
    });
    t.ops.forEach((o, i) => assert.ok(t.way.includes(i) || t.no[o], `${t.q}: a reason for ${o}`));
  }
  const p = data.practice;
  onlyOne(p[0], '(3 + *n*) × 8');
  onlyOne(p[1], '(*n* − 8) × 3');
  onlyOne(p[2], '(*n* + 4) ÷ 5');
  onlyOne(p[7], '(*y* ÷ 4 + 3) × 8');
  for (const x of [-3, 0, 2, 7.5])
    assert.equal(calc('3(*x* + 2)', { x }) - calc('3*x* + 2', { x }), 4, 'never the same');
});
