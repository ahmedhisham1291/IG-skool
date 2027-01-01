// The lab "Rotating shapes": every answer is worked out again here (docs/adr/0156).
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
  'work 1': right([5, 2]),
  'work 2': [4 - 1, 5 - 3, ...about([1, 3], [4, 5], half)],
  'practice 1': 'Angle, direction, centre',
  'practice 2': '270° clockwise',
  'practice 3': half([3, 7]),
  'practice 4': right([-4, 1]),
  'practice 5': left([6, -2]),
  'practice 6': about([2, 1], [2, 5], right),
  'practice 7': 'It stays',
  'practice 8': 'P',
  'practice 9': about([-1, 2], [1, 3], half),
  'practice 10': 'She turned anticlockwise',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.put) {
    for (const p of [...t.pts, ...t.pts.map((p) => image(t.t, p))])
      assert.ok(inside(p, t.box), `${t.q} ${p}`);
    for (const i of t.ask ?? []) assert.ok(t.pts[i], t.q);
  }
  for (const t of data.tap)
    for (const s of t.steps) {
      const list = t.pts.map((p) => image(s.t, p));
      for (const p of list) assert.ok(inside(p, t.box), `${t.q} ${p}`);
      for (const [o, why] of s.not) {
        const other = t.pts.map((p) => image(o, p));
        assert.ok(why && JSON.stringify(other) !== JSON.stringify(list), t.q);
        for (const p of other) assert.ok(inside(p, t.box), `${t.q} ${p}`);
      }
    }
  const q = data.practice[7];
  assert.deepEqual(shapeOf(q, 'A').map(left), shapeOf(q, 'P'));
  assert.deepEqual(left([4, 1]), [-1, 4]);
  assert.deepEqual(right([4, 1]), [1, -4]);
});
