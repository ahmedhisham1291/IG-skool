// The lab "Reflecting shapes": every answer is worked out again here (docs/adr/0156).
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
const middle = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const inside = ([x, y], box) => x >= box[0] && y >= box[1] && x <= box[2] && y <= box[3];
const shapeOf = (q, name) => q.pic[1].shapes.find((s) => s[0] === name)[1];

const hand = {
  'work 1': [6 - 2, ...flipX([2, 5], 6)],
  'work 2': [middle([3, 4], [3, -6])[1]],
  'practice 1': '*y* = 4',
  'practice 2': flipX([7, 2], 4),
  'practice 3': flipY([-2, 5], 1),
  'practice 4': flipY([3, -4], 0),
  'practice 5': 'P',
  'practice 6': 'It stays at (5, −2)',
  'practice 7': [middle([-5, 3], [1, 3])[0]],
  'practice 8': flipX([4, 1], 2.5),
  'practice 9': 'He used the line *x* = 2',
  'practice 10': (o) => o !== 'Left and right',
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
  assert.deepEqual(flipX([1, 6], 2), [3, 6]);
  assert.deepEqual(flipY([1, 6], 2), [1, -2]);
  const q = data.practice[4];
  const red = q.pic[1].mirror[1];
  assert.deepEqual(
    shapeOf(q, 'A').map((p) => flipX(p, red)),
    shapeOf(q, 'P'),
  );
});
