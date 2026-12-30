// The lab "Comparing proportions": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'shade 1': [12 / 3, 12 / 4],
  'shade 2': [(84 * 3) / 7, (84 * 5) / 12],
  'practice 6': [Math.round((12 / 30) * 100), Math.round((11 / 25) * 100)],
  // The choices in words, read and decided one by one.
  'practice 1': '3 : 12',
  'practice 2': '3 : 5',
  'practice 3': 'Mai',
  'practice 4': 'They are the same',
  'practice 5': 'The first shop',
  'practice 7': 'Cake A',
  'practice 8': 'They must compare fractions of the whole',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const part = (...r) => r[0] / r.reduce((x, y) => x + y, 0);
  assert.ok(part(12, 3) > part(6, 2), 'darker: more red');
  assert.ok(part(5, 3) > part(7, 5), 'lighter: more white');
  assert.ok(part(9, 2) > part(4, 1), 'more pineapple');
  assert.equal(part(20, 8), part(35, 14));
  assert.ok(part(18, 42) > part(25, 60), 'more coats');
  assert.ok(part(2, 1, 3) > part(3, 2, 5), 'more sugar');
  assert.ok(part(2, 5) > part(3, 8), 'darker blue');
  assert.deepEqual(
    data.mix.map((t) => Math.sign(part(...t.a) - part(...t.b))),
    [-1, 1, 0],
  );
});
