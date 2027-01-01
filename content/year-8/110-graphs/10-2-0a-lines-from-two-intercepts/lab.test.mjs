// The lab "Lines from two intercepts": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc, holdsAt } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

/** The one whole number from -60 to 60 that makes the equation true with these letters. */
const solve = (eq, letter, known = {}) => {
  const fits = Array.from({ length: 121 }, (_, i) => i - 60).filter((n) =>
    holdsAt(eq, { ...known, [letter]: n }),
  );
  assert.equal(fits.length, 1, eq);
  return fits[0];
};
const BOTH = (q) => [solve(q.eq, 'x', { y: 0 }), solve(q.eq, 'y', { x: 0 })];

const hand = {
  'work 1': BOTH,
  'work 2': BOTH,
  'work 3': (q) => [solve(q.eq, 'x', { y: 0 }), 10 / 4],
  'practice 1': (q) => [solve(q.eq, 'x', { y: 0 })],
  'practice 2': (q) => [solve(q.eq, 'y', { x: 0 })],
  'practice 3': '5*x* + 2*y* = 10',
  'practice 4': '*x* + *y* = 8',
  'practice 5': (q) => [solve(q.eq, 'y', { x: 5 })],
  'practice 6': BOTH,
  'practice 7': 'The point is (0, 10)',
  'practice 8': (q) => [(solve(q.eq, 'x', { y: 0 }) * solve(q.eq, 'y', { x: 0 })) / 2],
  'work 4': 'They are parallel',
  'practice 9': '(0, 9)',
  'practice 10': '3*x* + 2*y* = 0',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.axes) {
    const [x, y] = [t.c / t.a, t.c / t.b];
    assert.ok(holdsAt(t.eq, { x, y: 0 }) && holdsAt(t.eq, { x: 0, y }), t.q);
    assert.ok(Number.isInteger(x) && x >= t.grid.x[0] && x <= t.grid.x[1], t.q);
    assert.ok(Number.isInteger(y) && y >= t.grid.y[0] && y <= t.grid.y[1], t.q);
  }
  // Only the right equation is true for every point of the line.
  const on = (q, points) =>
    q.options.forEach((o, i) =>
      assert.equal(
        points.every(([x, y]) => holdsAt(o, { x, y })),
        i === q.a,
        o,
      ),
    );
  const line = (l) => [0, 2, 5].map((x) => [x, l.m * x + l.c]);
  on(data.practice[2], line(data.practice[2].pic[1].lines[0]));
  on(data.practice[3], [
    [8, 0],
    [0, 8],
  ]);
  const shared = data.practice[8];
  shared.options.forEach((o, i) => {
    const [x, y] = o.match(/\d+/g).map(Number);
    const all = shared.eq.split('\n').every((l) => holdsAt(l, { x, y }));
    assert.equal(all, i === shared.a, o);
  });
  on(data.practice[9], [
    [0, 0],
    [2, -3],
  ]);
  for (const [x, y] of line(data.practice[7].pic[1].lines[0]))
    assert.ok(holdsAt(data.practice[7].eq, { x, y }));
  assert.ok(holdsAt(data.practice[6].eq, { x: 0, y: 10 }));
  assert.equal(calc('4*x*', { x: 10 }), 40);
});
