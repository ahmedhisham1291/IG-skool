// The lab "Highest common factor": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, hcf, lcm } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'powers 1': [2, 2],
  'powers 2': [hcf(180, 168)],
  'powers 3': [hcf(2 ** 3 * 5, 3 ** 2 * 7)],
  'use 1': [hcf(48, 36)],
  'use 2': [hcf(9, 27)],
  'use 3': [hcf(24, 36, 60)],
  'practice 1': [hcf(16, 24)],
  'practice 2': [hcf(360, 756)],
  'practice 3': [hcf(84, 126)],
  'practice 4': [hcf(13, 52)],
  'practice 5': [hcf(25, 36)],
  'practice 6': '72 is bigger than 18',
  'practice 7': [hcf(30, 45, 105)],
  'practice 8': [hcf(240, 180)],
  'practice 9': [[1, 2, 3, 4].find((n) => hcf(2 ** 3 * 5 ** 2, 2 ** n * 5) === 20)],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.equal(hcf(2 ** 3 * 3 ** 2, 2 ** 2 * 3 ** 4), 2 ** 2 * 3 ** 2);
  assert.deepEqual([2 ** 2 * 3 ** 2 * 5, 2 ** 3 * 3 * 7], [180, 168]);
  assert.deepEqual([2 ** 3 * 3 ** 2 * 5, 2 ** 2 * 3 ** 3 * 7], [360, 756]);
  // The usual mistake is named only when the number is the LCM.
  assert.deepEqual([lcm(16, 24), lcm(84, 126), lcm(180, 168)], [48, 252, 2520]);
  assert.deepEqual(
    data.pairs.map((p) => hcf(...p.n)),
    [6, 4, 1],
  );
  for (const p of data.pairs)
    assert.deepEqual(
      [p.l, p.r].map((l) => l.reduce((a, b) => a * b)),
      p.n,
    );
});
