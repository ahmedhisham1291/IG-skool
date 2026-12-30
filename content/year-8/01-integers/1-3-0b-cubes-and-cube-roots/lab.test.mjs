// The lab "Cubes and cube roots": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, upTo } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'roots 3': '√(−64)',
  'solve 1': '*x* = 6 only',
  'practice 6': 'Yes',
  'practice 8': (t) =>
    upTo(30).some((n) => n ** 2 === Number(t)) && upTo(30).some((n) => n ** 3 === Number(t)),
  'practice 9': upTo(30, -30).filter((x) => x ** 4 === 81),
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.equal((-4) ** 3 - -4, -60);
  assert.deepEqual(
    upTo(30, -30).filter((x) => x ** 3 === 216),
    [6],
  );
  assert.deepEqual(
    upTo(3, 0).filter((x) => x ** 3 + x === 10),
    [2],
  );
  assert.equal(17 ** 3, 4913);
  assert.deepEqual(data.find.map(Math.cbrt).map(Math.round), [4, -3, -5]);
});
