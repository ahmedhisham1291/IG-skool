// The lab "Dividing integers": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, value } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'signs 1': (t) => value(t) < 0,
  'signs 2': [-60 / 20],
  'practice 4': [80 / -10],
  'practice 8': [-108 / 18 / 3],
  'practice 9': 'No, *x* = 45',
  'practice 10': '−[[2/3]]',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.equal(45 / -5, -9);
  assert.equal(value('−[[2/3]]'), -14 / 21);
  assert.equal(6 * 3, 18, 'the pyramid stands');
  assert.equal(data.practice.length, 10);
});
