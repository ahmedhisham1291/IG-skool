// The lab "Equations with brackets": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { holdsAt, proved, same } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 1': proved,
  'work 2': proved,
  'work 3': proved,
  'practice 1': proved,
  'practice 2': proved,
  'practice 3': proved,
  'practice 4': proved,
  'practice 5': proved,
  'practice 6': proved,
  'practice 7': proved,
  'practice 10': proved,
  'practice 9': [30 / 6 + 3],
  // The choices in words, read and decided one by one.
  'practice 8': '5*x* + 10 = 35',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const at = [{ x: 3 }, { x: 3 }, { x: 7.5 }];
  data.moves.forEach((t, i) => {
    assert.equal(t.lines.length, t.moves.length + 1);
    for (const l of t.lines) assert.ok(holdsAt(l, at[i]), `${t.q}: ${l}`);
    for (const m of t.moves) assert.equal(m.filter((x) => !x[1]).length, 1, t.q);
  });
  assert.ok(same('5(*x* + 2)', '5*x* + 10'));
});
