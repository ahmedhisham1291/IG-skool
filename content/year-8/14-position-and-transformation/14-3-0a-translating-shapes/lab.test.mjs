// The lab "Translating 2D shapes": every answer is worked out again here (docs/adr/0156).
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
  'work 1': shift([-2, 6], [7, -9]),
  'work 2': [-1 - 2, 9 - 7],
  'practice 1': '4 left, 3 up',
  'practice 2': shift([6, 2], [-2, 5]),
  'practice 3': shift([-1, -3], [0, -4]),
  'practice 4': (q) => {
    const [a, b] = [shapeOf(q, 'A'), shapeOf(q, 'B')];
    const way = [b[0][0] - a[0][0], b[0][1] - a[0][1]];
    a.forEach((p, i) => assert.deepEqual(shift(p, way), b[i]));
    return way;
  },
  'practice 5': shift([3, -5], [-4, 2]),
  'practice 6': [-7, 1],
  'practice 7': 'Only the position',
  'practice 8': shift([5, 1], [-1 - 2, 4 - 1]),
  'practice 9': shift([3, -2], [-5, 6]),
  'practice 10': 'She wrote the image, not the way',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.put) {
    for (const p of [...t.pts, ...t.pts.map((p) => image(t.t, p))])
      assert.ok(inside(p, t.box), `${t.q} ${p}`);
    for (const i of t.ask ?? []) assert.ok(t.pts[i], t.q);
  }
  for (const t of data.match) {
    const list = t.pts.map((p) => image(t.want, p));
    const begin = t.pts.map((p) => image(t.from, p));
    for (const p of [...t.pts, ...list]) assert.ok(inside(p, t.box), `${t.q} ${p}`);
    assert.notDeepEqual(list, begin, t.q);
  }
  assert.deepEqual(shift([1, 3], [3, -1]), [4, 2]);
});
