// The lab "Finding a position from two bearings": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';
import { angle, bearing, distance, walk } from '../../../../tooling/labs/plane-check.mjs';

/** The drawing has the bearing that its text says: places [x, y] in the picture. */
const seen = (q, from, to) => {
  const { places } = q.pic[1];
  return Math.round(bearing(places[from], places[to]));
};
/** Where two lines on bearings meet, or null when they only meet backwards. */
const cross = (a, on, b, to) => {
  const [u, v] = [walk([0, 0], on, 1), walk([0, 0], to, 1)];
  const det = v[0] * u[1] - u[0] * v[1];
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const s = (v[0] * dy - v[1] * dx) / det;
  const t = (u[0] * dy - u[1] * dx) / det;
  return s > 0 && t > 0 ? walk(a, on, s).map((n) => Math.round(n * 1e4) / 1e4) : null;
};

const hand = {
  'work 1': [6 * 5, 4.4 * 5],
  'work 2': (q) => {
    const { A, B, C } = q.pic[1].places;
    assert.deepEqual([seen(q, 'A', 'C'), seen(q, 'B', 'C')], [40, 310]);
    return [angle(C, A, B), angle(C, B, A), angle(A, C, B)].map(Math.round);
  },
  'practice 1': (q) => [seen(q, 'B', 'Ship')],
  'practice 2': [90 - 60, 330 - 270, 180 - 30 - 60],
  'practice 3': [(3.2 * 1500000) / 100000, (5 * 1500000) / 100000],
  'practice 5': (q) => {
    const { A, B, C } = q.pic[1].places;
    assert.equal(seen(q, 'A', 'B'), 25);
    for (const [p, r] of [
      [A, B],
      [B, C],
      [C, A],
    ])
      assert.ok(Math.abs(distance(p, r) - 5) < 0.02);
    return [seen(q, 'A', 'C'), seen(q, 'B', 'C'), seen(q, 'C', 'A')];
  },
  'practice 6': [70 + 180, 215 - 180],
  'practice 7': () => cross([0, 0], 45, [10, 0], 315),
  'practice 8': () => {
    const ship = cross([0, 0], 90, [6, -4], 0);
    return [distance([0, 0], ship), distance([6, -4], ship)].map(Math.round);
  },
  'practice 9': () => {
    const [b, c] = [walk([0, 0], 90, 8), walk([0, 0], 30, 8)];
    return [angle(b, [0, 0], c), distance(b, c), bearing(b, c)].map(Math.round);
  },
  // The choices in words, read and decided one by one.
  'work 3': 'The second bearing needs a north arrow at B',
  'practice 4': '060°',
  'practice 10': 'Two, from two different places',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.cross) {
    const [a, b] = [t.a, t.b].map((p) => p.slice(0, 2));
    const [, one, two] = /on (\d{3})° from A and on (\d{3})° from B/.exec(t.q);
    assert.deepEqual(t.want, [Number(one), Number(two)]);
    assert.ok(t.want.every((w) => w % 10 === 0));
    assert.ok(distance(cross(a, t.want[0], b, t.want[1]), t.ship) < 0.01, t.q);
  }
  // Only this bearing from B never meets the line on 050 from A.
  data.practice[3].options.forEach((o, i) =>
    assert.equal(cross([0, 0], 50, [5, 0], parseInt(o, 10)) === null, i === data.practice[3].a, o),
  );
});
