// The lab "Multiplying integers": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, value } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'signs 1': (t) => value(t) > 0,
  'signs 2': (t) => value(t) < 0,
  'pyramids 1': [2 * -3 * 5],
  'pyramids 2': [2 * -3 * (-3 * -5)],
  'pyramids 3': [-48 / -6],
  'practice 6': [Math.round(-3.9) * Math.round(-7.1)],
  'practice 7': (t) => value(t.replace(' and ', ' × ')) === -10,
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.equal(Math.round(-3.9 * -7.1 * 100) / 100, 27.69);
  assert.deepEqual([data.by, data.from, data.to], [-4, 3, -3]);
});
