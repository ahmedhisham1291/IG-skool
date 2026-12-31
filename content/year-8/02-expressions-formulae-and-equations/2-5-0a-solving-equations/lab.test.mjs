// The lab "Solving equations": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { proved } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 1': proved,
  'work 2': proved,
  'work 3': proved,
  'practice 2': proved,
  'practice 4': proved,
  'practice 5': proved,
  'practice 6': proved,
  'practice 9': proved,
  'practice 10': proved,
  'practice 3': [(17 - 5) / 2, (9 - 4) * 2],
  'practice 7': [(23 + 7) / 5],
  // The choices in words, read and decided one by one.
  'practice 1': '4*x* − 7 = 21',
  'practice 8': 'He added 10, but must subtract it',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.bars) {
    const x = ((t.r - t.b) * (t.d ?? 1)) / t.m;
    assert.ok(t.ok.includes(`*x* = ${x}`), t.ok);
    // One way to undo the number, one way to undo the factor.
    assert.equal(t.ops.filter((o) => o[1] === 'add' && o[2] === -t.b).length, 1);
    const undo = t.d ? ['times', t.d] : ['div', t.m];
    assert.equal(t.ops.filter((o) => o[1] === undo[0] && o[2] === undo[1]).length, 1);
  }
  assert.notEqual(5 * 10 + 10, 40);
  assert.equal(5 * 6 + 10, 40);
});
