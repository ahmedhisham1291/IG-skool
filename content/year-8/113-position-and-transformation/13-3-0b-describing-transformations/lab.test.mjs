// The lab "Describing transformations": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';
import {
  grow,
  mirrorX,
  mirrorY,
  move,
  points,
  turn,
} from '../../../../tooling/labs/plane-check.mjs';

/** The kit's list of a transformation, done here with our own functions. */
const act = ([kind, a, b, c], p) =>
  kind === 'move'
    ? move(p, a, b)
    : kind === 'flip'
      ? (a === 'x' ? mirrorX : mirrorY)(p, b)
      : kind === 'turn'
        ? turn(p, a, [b, c])
        : grow(p, a, [b, c]);
const all = (t, pts) => pts.map((p) => act(t, p));
const inside = (pts, [x0, y0, x1, y1]) =>
  pts.every(([x, y]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);
const step = (p, r) => [r[0] - p[0], r[1] - p[1]];
const middle = (p, r) => [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2];

const hand = {
  'work 1': (t) => ['The angle', 'The centre', 'Clockwise or anticlockwise'].includes(t),
  'work 2': (q) => step(...points(q.q)),
  'work 3': (q) => middle(...points(q.q)).slice(0, 1),
  'practice 1': (q) => {
    const [a, b] = q.pic[1].shapes.map((s) => s[1]);
    const steps = a.map((p, i) => step(p, b[i]).join());
    assert.equal(new Set(steps).size, 1);
    return step(a[0], b[0]);
  },
  'practice 3': (q) => middle(...points(q.q)).slice(0, 1),
  'practice 4': (q) => middle(...points(q.q)),
  'practice 7': [3, -2],
  'practice 10': [2 + 4, 3 - 5],
  // The choices in words, read and decided one by one.
  'practice 2': '*y* = 3',
  'practice 5': 'A rotation of 180°, centre (4, 3)',
  'practice 6': '90° clockwise, centre (2, 2)',
  'practice 8': '90° anticlockwise, centre (1, 2)',
  'practice 9': 'Reflection in *x* = 5',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.match) {
    const image = all(t.want, t.pts);
    assert.ok(inside(image, t.box), t.q);
    assert.notDeepEqual(all(t.from, t.pts), image);
    const NAME = { flip: 'Reflection', move: 'Translation', turn: 'Rotation' };
    assert.deepEqual(
      t.kinds.filter(([, why]) => why === '').map(([name]) => name),
      [NAME[t.want[0]]],
    );
  }
  // Each drawing with choices: only the right one takes A to B, corner by corner.
  const only = (q, list) => {
    const [a, b] = q.pic[1].shapes.map((s) => s[1]);
    list.forEach((t, i) =>
      assert.equal(JSON.stringify(all(t, a)) === JSON.stringify(b), i === q.a, q.options[i]),
    );
  };
  only(data.practice[1], [
    ['flip', 'x', 3],
    ['flip', 'y', 3],
    ['flip', 'y', 4],
    ['turn', 180, 0, 0],
  ]);
  only(data.practice[4], [
    ['flip', 'x', 4],
    ['turn', 180, 4, 3],
    ['move', 4, 3],
  ]);
  only(data.practice[5], [
    ['turn', 90, 2, 2],
    ['turn', 270, 2, 2],
    ['flip', 'y', 2],
  ]);
  assert.deepEqual(turn(turn([5, 1], 90, [1, 2]), -90, [1, 2]), [5, 1]);
});
