// The lab "Changing a ratio into a fraction": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, upTo } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'frac 2': [(60 * 7) / 12],
  'frac 3': [3, 8 - 3],
  'practice 2': [(30 * 3) / 10],
  'practice 3': (t) => Number(t) % (3 + 5) === 0,
  'practice 4': upTo(49).filter((n) => n > 40 && n % 11 === 0),
  'practice 5': [7 - 2, 2],
  'practice 6': [(2700 * 3) / 9],
  'practice 7': [(12 / 3) * 8],
  'practice 8': upTo(4)
    .filter((n) => 32 % (n + 5) === 0)
    .map((n) => (n * 32) / (n + 5)),
  // The choices in words, read and decided one by one.
  'frac 1': '[[5/9]]',
  'practice 1': '[[7/8]]',
  'practice 9': '3 is only the white paint',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.bags) {
    const groups = t.want / (t.r[0] + t.r[1]);
    assert.ok(Number.isInteger(groups) && groups > 1 && groups <= 6);
  }
  const [a, b, c] = data.bags;
  assert.equal(a.want, 20);
  assert.deepEqual(
    upTo(39).filter((n) => n > 30 && n % 7 === 0),
    [b.want],
  );
  assert.equal((c.want * c.r[0]) / (c.r[0] + c.r[1]), 3);
});
