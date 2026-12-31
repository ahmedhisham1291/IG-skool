import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as G from './graph-check.mjs';

test('rules are read from words', () => {
  const read = (t) => G.rules(t).map(({ m, c }) => [m, c]);
  assert.deepEqual(read('*y* = 2*x* − 3 and *c* = 45*n* + 25'), [
    [2, -3],
    [45, 25],
  ]);
  assert.deepEqual(read('*y* = 9 − 2*x*, *y* = 12 − *x*, *y* = 5 + 3*x*'), [
    [-2, 9],
    [-1, 12],
    [3, 5],
  ]);
  assert.deepEqual(read('*y* = *x*, *y* = −*x* + 3, *y* = 4, *y* = ½*x* + 4'), [
    [1, 0],
    [-1, 3],
    [0, 4],
    [0.5, 4],
  ]);
  assert.deepEqual(read('*y* = −3*x* + 1, *h* = 0.5*t* + 2, *y* = −3'), [
    [-3, 1],
    [0.5, 2],
    [0, -3],
  ]);
});

test('points, lines and jars', () => {
  assert.deepEqual(G.points('through (−3, 4) and (1, −4)'), [
    [-3, 4],
    [1, -4],
  ]);
  assert.deepEqual(G.through([1, 2], [4, 14]), { m: 4, c: -2 });
  assert.deepEqual(G.meet({ m: 20, c: 30 }, { m: 30, c: 10 }), [2, 70]);
  assert.equal(
    G.read(
      {
        pts: [
          [0, 0],
          [10, 800],
          [25, 800],
          [45, 0],
        ],
      },
      35,
    ),
    400,
  );
  assert.deepEqual(
    G.rises(
      [
        [2, 1],
        [1, 1],
      ],
      3,
    ),
    [0.5, 0.5, 1],
  );
});
