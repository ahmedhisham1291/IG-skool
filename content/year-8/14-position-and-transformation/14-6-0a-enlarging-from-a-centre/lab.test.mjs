// The lab "Enlarging shapes": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const shift = ([x, y], [a, b]) => [x + a, y + b];
const flipX = ([x, y], at) => [at + (at - x), y];
const flipY = ([x, y], at) => [x, at + (at - y)];
const swap = ([x, y]) => [y, x];
const swapMinus = ([x, y]) => [0 - y, 0 - x];
/** A turn or an enlargement counted from its centre. */
const about = (c, p, turn) => shift(c, turn([p[0] - c[0], p[1] - c[1]]));
const right = ([x, y]) => [y, 0 - x];
const left = ([x, y]) => [0 - y, x];
const half = ([x, y]) => [0 - x, 0 - y];
const grow = (c, p, k) => about(c, p, ([x, y]) => [k * x, k * y]);
/** The image of a point under a transformation of the kit. */
const image = (t, p) => {
  const c = t.slice(2);
  if (t[0] === 'move') return shift(p, t.slice(1));
  if (t[0] === 'grow') return grow(c, p, t[1]);
  if (t[0] === 'turn') return t[1] ? about(c, p, { 90: right, 180: half, 270: left }[t[1]]) : p;
  if (t[1] === 'd') return t[2] > 0 ? swap(p) : swapMinus(p);
  return t[1] === 'x' ? flipX(p, t[2]) : flipY(p, t[2]);
};
const inside = ([x, y], box) => x >= box[0] && y >= box[1] && x <= box[2] && y <= box[3];
const shapeOf = (q, name) => q.pic[1].shapes.find((s) => s[0] === name)[1];

const hand = {
  'work 1': [4 - 2, 3 - 2, ...grow([2, 2], [4, 3], 3)],
  'work 2': [4.5 * 4, 62],
  'practice 1': [7 * 5],
  'practice 2': grow([0, 0], [3, -4], 2),
  'practice 3': grow([1, 0], [4, 2], 2),
  'practice 4': 'It stays',
  'practice 5': grow([0, 5], [1, 3], 3),
  'practice 6': (q) => {
    const [a, b] = [shapeOf(q, 'A'), shapeOf(q, 'B')];
    const long = (s) => s[1][0] - s[0][0];
    const high = (s) => s[2][1] - s[0][1];
    assert.equal(high(b) / high(a), long(b) / long(a));
    return [long(b) / long(a)];
  },
  'practice 7': (q) => {
    const centre = q.pic[1].rays[0][0];
    const list = shapeOf(q, 'A').map((p) => grow(centre, p, 2));
    assert.deepEqual(list, shapeOf(q, 'B'));
    return centre;
  },
  'practice 8': grow([-2, -1], [-1, -1], 4),
  'practice 9': 'She did not count from the centre',
  'practice 10': [21 / 3],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.put) {
    for (const p of [...t.pts, ...t.pts.map((p) => image(t.t, p))])
      assert.ok(inside(p, t.box), `${t.q} ${p}`);
    for (const i of t.ask ?? []) assert.ok(t.pts[i], t.q);
  }
  for (const t of data.size) for (const [, group] of t.items) assert.ok(t.groups[group], t.q);
  assert.deepEqual(grow([1, 1], [3, 4], 2), [5, 7]);
});
