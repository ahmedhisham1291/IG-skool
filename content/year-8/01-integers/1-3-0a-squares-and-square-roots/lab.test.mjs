// The lab "Squares and square roots": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, holds, upTo } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'roots 3': 'It is not possible',
  'solve 3': 'There is no solution',
  'practice 7': (t) => {
    const f = (x) => holds(t.replaceAll('*x*', x < 0 ? `(−${-x})` : `${x}`)) === true;
    return upTo(30, -30).filter(f).length === 2;
  },
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.deepEqual(data.find, [81, 144, -25]);
  assert.deepEqual(
    upTo(3, -3).filter((x) => x * x + x === 6),
    [-3, 2],
  );
  assert.equal(27 ** 2, 729);
});
