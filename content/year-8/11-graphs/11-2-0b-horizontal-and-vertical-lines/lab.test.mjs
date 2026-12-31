// The lab "Horizontal and vertical lines": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';
import { points } from '../../../../tooling/labs/graph-check.mjs';

const hand = {
  'work 1': (q) => {
    const [a, b] = points(q.q);
    assert.equal(a[0], b[0]);
    return [a[0]];
  },
  'work 2': (q) => [points(q.q)[0][1]],
  'work 3': [-1, 3],
  'practice 3': [5, -2],
  'practice 4': (t) => /^\*y\* = −?\d+$/.test(t),
  'practice 5': [6 - -1],
  'practice 6': (q) => {
    const [a, b, c, d] = q.pic[1].lines.map((l) => l.pts);
    const wide = b[0][0] - a[0][0];
    const high = d[0][1] - c[0][1];
    return [wide, high, wide * high];
  },
  'practice 8': (q) => [points(q.q)[0][0]],
  'practice 9': [10 - 3, 10 - -2, 10 - -5],
  // The choices in words, read and decided one by one.
  'practice 1': '*x* = 2',
  'practice 2': '*y* = −3',
  'practice 7': '*y* = 0',
  'practice 10': 'It is flat: *y* is 5 everywhere',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const FITS = [([x]) => x === 3, ([, y]) => y === -2, ([x, y]) => x + y === 4];
  data.pick.forEach((t, i) => {
    for (const [x, y, why] of t.pts) assert.equal(FITS[i]([x, y]), why === '', `${t.q} ${x}, ${y}`);
  });
});
