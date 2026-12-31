// The lab "Simultaneous equations": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';
import { holdsAt } from '../../../../tooling/labs/algebra-check.mjs';

const slotsOf = (q) => q.parts.filter((p) => typeof p === 'number');
/** Every line of a task is true for the answer in its last lines, and only the right move has no reason. */
const moves = (list, at) =>
  list.forEach((t, i) => {
    assert.equal(t.lines.length, t.moves.length + 1);
    for (const l of t.lines.flatMap((x) => x.split('\n')))
      assert.ok(holdsAt(l, at[i]), `${t.q} ${l}`);
    for (const m of t.moves) assert.equal(m.filter((x) => !x[1]).length, 1);
  });
/** "Solve A and B.": the last two boxes are x and y, and both equations hold; the box before is what is given. */
const both = (q, all) => {
  const [x, y] = slotsOf(q).slice(-2);
  for (const eq of /^Solve (.+)\.$/.exec(q.q)[1].split(' and '))
    assert.ok(holdsAt(eq, { x, y }), q.q);
  return Array.isArray(all) ? all : [x, y];
};

const hand = {
  'work 1': (q) => both(q, [15, 5, 21], 1),
  'work 2': (q) => both(q, [18, 6, 12], 1),
  'work 3': () => {
    const teas = 16 - 10;
    return [teas, teas / 2, (10 - teas / 2) / 2];
  },
  'practice 1': both,
  'practice 2': both,
  'practice 3': both,
  'practice 4': both,
  'practice 5': both,
  'practice 6': both,
  'practice 7': both,
  'practice 8': (q) => {
    const [a, b] = q.pic[1].lines;
    const x = (b.c - a.c) / (a.m - b.m);
    return [x, a.m * x + a.c];
  },
  'practice 9': (q) => {
    const [x, y] = [(17 + 3) / 2, (17 - 3) / 2];
    assert.ok(holdsAt('*x* + *y* = 17', { x, y }) && holdsAt('*x* − *y* = 3', { x, y }) && q);
    return [x, y, 2 * x + 3 * y];
  },
  // The choices in words, read and decided one by one.
  'practice 10': '*x* = −1, *y* = 3',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const height = (l, x) =>
    l.pts
      ? l.pts[0][1] +
        ((l.pts[1][1] - l.pts[0][1]) / (l.pts[1][0] - l.pts[0][0])) * (x - l.pts[0][0])
      : l.m * x + l.c;
  for (const t of data.ride) {
    const eqs = [...t.q.matchAll(/Line [AB] is (.+?)\. /g)].map((m) => m[1]);
    const [a, b] = t.graph.lines;
    for (const x of [0, 1, 4]) {
      assert.ok(holdsAt(eqs[0], { x, y: height(a, x) }), t.q);
      assert.ok(holdsAt(eqs[1], { x, y: height(b, x) }), t.q);
    }
    assert.equal(height(a, t.want), height(b, t.want));
    assert.ok(t.ok.includes(`*x* = ${t.want} and *y* = ${height(a, t.want)}`));
  }
  moves(data.move, [
    { x: 7, y: 3 },
    { x: 3, y: 4 },
    { x: 6, y: 3 },
  ]);
  const pair = data.practice[9];
  pair.options.forEach((o, i) => {
    const [x, y] = [...o.matchAll(/= (−?\d+)/g)].map((m) => Number(m[1].replace('−', '-')));
    const fits = holdsAt('*y* = 3(*x* + 2)', { x, y }) && holdsAt('*x* + *y* = 2', { x, y });
    assert.equal(fits, i === pair.a, o);
  });
});
