// The lab "Dividing powers": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'change 1': [Math.log2(4 ** 5 / 2 ** 3)],
  'change 2': [Math.round(Math.log(9 ** 3 / 3 ** 4) / Math.log(3))],
  'practice 4': '8^{4}',
  'practice 7': [Math.log2(4 ** 4 / 2 ** 5)],
  'practice 8': [Math.round(Math.log(25 ** 3 / 5 ** 4) / Math.log(5))],
  'practice 9': [Math.log(27 ** 2 / 3 ** 6)],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.equal(8 ** 6 / 8 ** 2, 8 ** 4);
  assert.deepEqual(
    data.cancel.map((c) => c.m - c.n),
    [3, 2, 0],
  );
});
