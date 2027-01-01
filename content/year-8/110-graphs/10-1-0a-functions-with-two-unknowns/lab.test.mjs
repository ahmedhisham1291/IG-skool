// The lab "Functions with two unknowns": every answer is worked out again here (docs/adr/0156).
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

const hand = {
  'work 1': (q) => [calc('2*k* + 0.5*m*', { k: 9, m: 14 }), solve(q.eq, 'm', { C: 40, k: 15 })],
  'work 2': (q) => [solve(q.eq, 'S', { r: 12, w: 5 }), solve(q.eq, 'w', { S: 30, r: 9 })],
  'practice 1': '*x* pens at 3 dollars and *y* books at 8 dollars cost 50 dollars',
  'work 3': '*x* + *y* = 64',
  'work 4': (q) => {
    const [cards, score] = q.eq.split('\n');
    const r = Array.from({ length: 13 }, (_, n) => n).find((n) =>
      holdsAt(score, { s: n, l: solve(cards, 'l', { s: n }) }),
    );
    return [r, 12 - r];
  },
  'practice 2': '*m* = 2*z* − 5',
  'practice 3': (q) => [solve(q.eq, 'b', { a: 2 })],
  'practice 4': '*x* = 4, *y* = 2',
  'practice 5': [solve('*P* = 2*l* + 2*w*', 'l', { P: 30, w: 4 })],
  'practice 6': [
    Array.from({ length: 9 }, (_, long) => 32 - 8 * long).filter((r) => r >= 0).length,
  ],
  'practice 7': (q) => [solve(q.eq, 'x', { y: 0 })],
  'practice 8': 'There is no half box',
  'practice 9': '*c* = 2*s*',
  'practice 10': 'It goes down by 3',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.pairs) {
    const [a, b] = t.by;
    let fits = 0;
    for (let i = 0; i * a <= t.total; i += 1) if ((t.total - i * a) % b === 0) fits += 1;
    assert.equal(fits, t.need, t.q);
  }
  const { eq, options, a } = data.practice[3];
  options.forEach((o, i) => {
    const [x, y] = o.match(/\d+/g).map(Number);
    assert.equal(holdsAt(eq, { x, y }), i === a, o);
  });
  assert.ok(holdsAt(data.practice[7].eq, { x: 6.5, y: 2 }));
});
