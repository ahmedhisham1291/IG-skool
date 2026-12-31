// The lab "Upper and lower bounds": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, slotsOf } from '../../../../tooling/labs/plain-check.mjs';

const near = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
/** Round to the nearest `to`, half goes up. */
const round = (v, to) => Math.floor(v / to + 0.5 + 1e-9) * to;
/** The range of a rounded number, checked from both sides. */
const range = (n, to) => {
  const [low, high] = [n - to / 2, n + to / 2];
  assert.ok(near(round(low, to), n) && !near(round(low - to / 1000, to), n));
  assert.ok(near(round(high - to / 1000, to), n) && !near(round(high, to), n));
  return [low, high];
};
const rounded = (q) => {
  const [, to, n] = /nearest (whole number|\d+)\. The answer is (\d+)\./.exec(q.q);
  return range(Number(n), Number(to) || 1);
};
/** All numbers with this step that round to n. */
const list = (n, to, step) =>
  Array.from({ length: 41 }, (_, i) => Number((n + (i - 20) * step).toFixed(3))).filter((v) =>
    near(round(v, to), n),
  );
const ends = (v) => [v[0], v.at(-1)];

const hand = {
  'work 1': [...ends(list(270, 10, 1)), list(270, 10, 1).length],
  'work 2': rounded,
  'work 3': rounded,
  'practice 1': ends(list(55, 1, 0.1)),
  'practice 2': rounded,
  'practice 3': rounded,
  'practice 4': '23.5 ≤ *x* < 24.5',
  'practice 5': [(155 + 165) / 2, 165 - 155],
  'practice 6': [(1550 + 1650) / 2, 1650 - 1550],
  'practice 7': (o) => round(Number(o), 10) === 60,
  'practice 8': range(500, 10).map((v) => 2 * v),
  'practice 9': range(150, 10).map((v) => 4 * v),
  'practice 10': range(7200, 100),
  'practice 11': (q) => {
    range(3.4, 0.1).forEach((v, i) => assert.ok(near(v, slotsOf(q)[i])));
    return slotsOf(q);
  },
  'practice 12': '8.5 rounds to 9',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.bound) {
    assert.ok(t.q.includes(t.to === 1 ? 'nearest whole number' : `nearest ${t.to}.`), t.q);
    assert.ok(t.q.includes(`The answer is ${t.n}.`), t.q);
    assert.equal(t.q.startsWith('A whole number'), Boolean(t.whole));
    // The bounds can be reached with the two buttons.
    assert.ok(near((t.to / 2 / t.by) % 1, 0));
    range(t.n, t.to);
  }
  assert.deepEqual(range(24, 1), [23.5, 24.5]);
  assert.equal(round(160, 10), 160);
  assert.equal(round(8.5, 1), 9);
});
