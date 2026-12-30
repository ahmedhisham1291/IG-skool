// The lab "Powers and the zero index": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, value } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'practice 3': [32 * 2 * 2],
  'practice 6': 'They multiplied 2 × 6',
  'practice 8': [1 + 2 + 4 + 8 + 16, 5],
  'practice 9': 'No: 21 is not 63',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.equal(value('2^{0} + 2^{1} + 2^{2} + 2^{3} + 2^{4}'), 2 ** 5 - 1);
  assert.deepEqual([value('4^{0} + 4^{1} + 4^{2}'), 4 ** 3 - 1], [21, 63]);
  assert.deepEqual(
    data.make.map((m) => m.b ** m.n),
    [32, 81, 1],
  );
});
