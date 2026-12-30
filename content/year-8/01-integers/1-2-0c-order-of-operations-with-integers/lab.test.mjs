// The lab "Order of operations with integers": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, value } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'move 1': [-2 * (-5 * -3), -2 * -5 * -3],
  'move 2': [-40 / (-10 / -2), -40 / -10 / -2],
  'practice 8': [(-8) ** 2 / -2],
  'practice 9': '−2 × (3 − 15)',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.equal(value('−2 × (3 − 15)'), 24);
  assert.equal(value('−2 × 3 − 15'), -21);
  // Every line of the tapping step has the same value, and its last line is the answer.
  assert.deepEqual(
    data.sums.map((lines) => {
      const all = lines.map((l) => value(l.t.join(' ')));
      assert.ok(
        all.every((v) => v === all[0]),
        lines[0].t.join(' '),
      );
      return all[0];
    }),
    [-7, 12, 14, -8],
  );
  // Every other sign or power of a line has its reason.
  for (const l of data.sums.flat()) {
    const live = l.t.flatMap((t, i) => (/^[+−×÷]$|\^/.test(t) && l.t.length > 1 ? [i] : []));
    assert.deepEqual(live.filter((i) => i !== l.a).map(String), Object.keys(l.why ?? {}));
  }
});
