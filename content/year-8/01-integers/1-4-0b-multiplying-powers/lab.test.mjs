// The lab "Multiplying powers": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'again 1': [3 + 3],
  'again 2': [2 + 2 + 2 + 2],
  'again 3': [5 + 5 + 5],
  'practice 5': '5^{5}',
  'practice 8': [Math.log2(4 ** 3 * 2 ** 5)],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.equal(5 ** 3 * 5 ** 2, 5 ** 5);
  assert.equal(12 ** 4, 20736);
  assert.deepEqual(
    data.goals.map((g) => g.sum),
    [7, 6, 4],
  );
});
