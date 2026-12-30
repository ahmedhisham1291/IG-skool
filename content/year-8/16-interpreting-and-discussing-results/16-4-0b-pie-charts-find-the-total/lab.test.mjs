// The lab "Pie charts: find the total": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'one 1': [72 / 12, (360 / 72) * 12],
  'one 2': [150 / 6],
  'one 3': [360 / 45],
  'percent 1': [(14 * 100) / 20],
  'percent 2': [(3 * 100) / 5],
  'practice 1': [(360 / 90) * 11],
  'practice 2': [(360 / 30) * 7],
  'practice 3': [(600 * 90) / 45],
  'practice 4': [(600 * 120) / 200],
  'practice 5': [(180 * 100) / 360, (180 * 100) / 75],
  'practice 6': [360 - 95 - 145, (36 * 360) / 120],
  'practice 7': [(7 * 100) / 25],
  // The choices in words, read and decided one by one.
  'practice 8': 'The second total is half the first',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.ok(data.copies.every((c) => 360 % c.angle === 0));
  assert.deepEqual(
    data.copies.map((c) => (360 / c.angle) * c.n),
    [60, 45, 90],
  );
  assert.equal(data.percent[0].pic[1].pies[0].parts[0][1], 20);
});
