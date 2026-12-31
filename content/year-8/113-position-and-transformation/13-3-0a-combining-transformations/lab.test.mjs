// The lab "Combining transformations": every answer is worked out again here (docs/adr/0156).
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

const hand = {
  'work 1': (q) => {
    const one = mirrorX(points(q.q)[0], 4);
    return [...one, ...move(one, 1, -3)];
  },
  'work 2': (q) => {
    const [p, c] = points(q.q);
    const one = turn(p, 180, c);
    return [...one, ...mirrorY(one, 3)];
  },
  'work 3': (q) => {
    const [p] = points(q.q);
    return [...mirrorX(move(p, 3, 0), 3), ...move(mirrorX(p, 3), 3, 0)];
  },
  'practice 1': (q) => mirrorY(points(q.q)[0], 4),
  'practice 2': (q) => move(mirrorX(points(q.q)[0], 0), 2, -5),
  'practice 4': (q) => {
    const one = turn(...[points(q.q)[0], 90, [0, 0]]);
    return [...one, ...mirrorY(one, 0)];
  },
  // Moving, flipping and turning keep every length and every angle, but not the place or the direction.
  'practice 5': (t) =>
    ['The lengths', 'The angles', 'The shape is congruent to the image'].includes(t),
  'practice 6': (q) => {
    const [p, c] = points(q.q);
    const one = turn(p, -90, c);
    return [...one, ...move(one, 4, 1)];
  },
  'practice 7': (q) => {
    const [p] = points(q.q);
    const end = mirrorX(mirrorX(p, 2), 5);
    return [...end, end[0] - p[0], end[1] - p[1]];
  },
  'practice 9': (q) => {
    const before = mirrorY(points(q.q)[0], 1);
    return [...before, ...move(before, -3, 2)];
  },
  // The choices in words, read and decided one by one.
  'practice 3': 'P',
  'practice 8': 'A rotation of 180° about (0, 0)',
  'practice 10': 'Two translations',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.move) {
    let now = t.pts;
    for (const s of t.steps) {
      const images = [s.t, ...s.not.map(([other]) => other)].map((x) => all(x, now));
      assert.equal(new Set(images.map((i) => JSON.stringify([...i].sort()))).size, 3, t.q);
      for (const i of images) assert.ok(inside(i, t.box), `${t.q} ${JSON.stringify(i)}`);
      assert.ok(s.place >= 0 && s.place <= 2);
      now = images[0];
    }
  }
  assert.notDeepEqual(
    data.move[0].steps.reduce((p, s) => all(s.t, p), data.move[0].pts),
    data.move[2].steps.reduce((p, s) => all(s.t, p), data.move[2].pts),
    'the order matters',
  );
  const which = data.practice[2];
  const [a, ...others] = which.pic[1].shapes;
  const image = all(['move', 0, 2], all(['flip', 'x', 4], a[1]));
  const sorted = (pts) => JSON.stringify([...pts].sort());
  others.forEach((o, i) => assert.equal(sorted(o[1]) === sorted(image), i === which.a, o[0]));
  assert.deepEqual(mirrorX(mirrorY([4, 3], 0), 0), turn([4, 3], 180, [0, 0]));
});
