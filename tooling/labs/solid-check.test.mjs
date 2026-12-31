import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as S from './solid-check.mjs';

const box = (a, b, len) => ({
  face: [
    [0, 0],
    [a, 0],
    [a, b],
    [0, b],
  ],
  len,
});

test('volumes and areas', () => {
  assert.equal(S.prism(box(2, 3, 4)), 24);
  assert.equal(S.inPi(S.cylinder(3, 5)), 45);
  assert.equal(S.inPi(S.skin(3, 8)), 66);
  assert.equal(S.inPi(S.skin(5, 4, 1)), 65);
  assert.equal(S.triangular(8, 6, 10, 6, 10), 288);
  assert.equal(S.squarePyramid(10, 13), 360);
  assert.equal(S.places(1.25), 1.3);
});

test('planes of symmetry', () => {
  assert.equal(S.planes(S.corners(box(4, 3, 7))), 3);
  assert.equal(S.planes(S.corners(box(4, 4, 7))), 5);
  assert.equal(S.planes(S.corners(box(4, 4, 4))), 9);
  assert.equal(S.planes(S.pyramid(5)), 5);
  assert.equal(
    S.mirrors(box(4, 3, 7), [
      [0, 0, 0],
      [4, 3, 0],
      [4, 3, 7],
    ]),
    false,
  );
  assert.equal(
    S.mirrors(box(4, 4, 7), [
      [0, 0, 0],
      [4, 4, 0],
      [4, 4, 7],
    ]),
    true,
  );
});
