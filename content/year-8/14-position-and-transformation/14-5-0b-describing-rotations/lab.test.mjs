// The lab "Describing rotations": every answer is worked out again here (docs/adr/0156).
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
  'work 1': middle([-2, 5], [4, 1]),
  'work 2': '90° clockwise',
  'practice 1': '180°',
  'practice 2': middle([3, 8], [7, 2]),
  'practice 3': [360 - 90],
  'practice 4': '90° anticlockwise',
  'practice 5': (q) => q.pic[1].shapes[0][1][0],
  'practice 6': '90° anticlockwise',
  'practice 7': (q) => {
    const [a, b] = [shapeOf(q, 'A'), shapeOf(q, 'B')];
    const centre = middle(a[0], b[0]);
    a.forEach((p, i) => assert.deepEqual(about(centre, p, half), b[i]));
    return centre;
  },
  'practice 8': 'Halfway is right only for 180°',
  'practice 9': '180° about (0, 0)',
  'practice 10': (o) => o.includes('about') && /clockwise|180/.test(o),
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.match) {
    const list = t.pts.map((p) => image(t.want, p));
    const begin = t.pts.map((p) => image(t.from, p));
    for (const p of [...t.pts, ...list]) assert.ok(inside(p, t.box), `${t.q} ${p}`);
    assert.notDeepEqual(list, begin, t.q);
  }
  for (const t of data.full) for (const [, group] of t.items) assert.ok(t.groups[group], t.q);
  const q = data.practice[3];
  assert.deepEqual(shapeOf(q, 'A').map(left), shapeOf(q, 'B'));
  assert.deepEqual(about([1, 1], [4, 3], right), [3, -2]);
  assert.deepEqual(left([5, 0]), [0, 5]);
  assert.deepEqual(half([-6, 2]), [6, -2]);
});
