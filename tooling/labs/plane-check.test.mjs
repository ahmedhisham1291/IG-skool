import assert from 'node:assert/strict';
import { test } from 'node:test';

import * as P from './plane-check.mjs';

test('points and transformations', () => {
  assert.deepEqual(P.points('P is (2, −5) and Q is (0, 1.5).'), [
    [2, -5],
    [0, 1.5],
  ]);
  assert.deepEqual(P.along([2, 1], [11, 13], 1 / 3), [5, 5]);
  assert.deepEqual(P.mirrorX([1, 4], 4), [7, 4]);
  assert.deepEqual(P.mirrorY([5, 2], 4), [5, 6]);
  assert.deepEqual(P.turn([2, 5], 90, [0, 0]), [5, -2]);
  assert.deepEqual(P.turn([1, 3], 270, [2, 2]), [1, 1]);
  assert.deepEqual(P.grow([3, 2], 2, [4, 4]), [2, 0]);
  assert.equal(
    P.area([
      [0, 0],
      [4, 0],
      [0, 3],
    ]),
    6,
  );
});
test('bearings', () => {
  assert.equal(P.bearing([0, 0], [1, 0]), 90);
  assert.equal(P.bearing([0, 0], [-1, 1]), 315);
  const end = P.walk(P.walk([0, 0], 80, 5), 200, 5);
  assert.ok(Math.abs(P.bearing(end, [0, 0]) - 320) < 1e-9);
  assert.ok(Math.abs(P.angle([0, 1], [0, 0], [1, 0]) - 90) < 1e-9);
});
