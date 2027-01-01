// The lab "Sequences from patterns": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

/** Pattern n, counted piece by piece. */
const COUNT = {
  squares: (n) => n + n + (n + 1),
  triangles: (n) => n + (n + 1),
  hexagons: (n) => 4 * n + (n + 1),
  stairs: (n) => Array.from({ length: n }, (_, i) => i + 1).reduce((a, b) => a + b, 0),
  frames: (n) => (n + 2) ** 2 - n ** 2,
  block: (n) => n * n,
  corner: (n) => n + n + 1,
};
const pieces = (q, n) => COUNT[q.pic[1].kind](n);
/** The last pattern with at most this many pieces. */
const last = (q, most) => {
  let n = 1;
  while (pieces(q, n + 1) <= most) n += 1;
  return n;
};

const hand = {
  'work 1': (q) => [10 - 1, pieces(q, 10)],
  'work 2': [8 + 11 * 5],
  'practice 1': (q) => [pieces(q, 4)],
  'practice 2': (q) => [pieces(q, 8)],
  'practice 3': 'One side is there already',
  'practice 4': (q) => [pieces(q, 7)],
  'practice 5': (q) => [pieces(q, 5)],
  'practice 6': (q) => [pieces(q, 7)],
  'practice 7': (q) => [last(q, 81)],
  'practice 8': (q) => [last(q, 40)],
  'practice 9': (q) => [last(q, 30), 30 - pieces(q, last(q, 30))],
  'practice 10': 'The dot in the corner',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.build) {
    const right = t.tiles.filter((x) => !x[1]).map((x) => x[0]);
    const f = COUNT[t.kind];
    const want = t.kind === 'stairs' ? f(6) : `+ ${f(2) - f(1)}`;
    assert.deepEqual(right, [want], t.q);
  }
  const [squares, block] = [data.practice[7], data.practice[6]];
  assert.ok(pieces(squares, 13) === 40 && pieces(block, 9) === 81);
  assert.equal(COUNT.corner(20), 41);
});
