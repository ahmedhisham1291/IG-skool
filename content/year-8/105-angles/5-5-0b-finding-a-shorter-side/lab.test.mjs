// The lab "Finding a shorter side": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { figures, soundFigure } from '../../../../tooling/labs/angle-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const one = (v) => Math.round(v * 10) / 10;
/** The hypotenuse, or with `short` the short side next to a known one. */
const c = (a, b) => Math.hypot(a, b);
const short = (hyp, a) => Math.sqrt(hyp ** 2 - a ** 2);
/** Rounded so that 24.000000001 is 24. */
const n = (v) => Math.round(v * 1e6) / 1e6;

const hand = {
  'work 1': [15 ** 2 - 9 ** 2, short(15, 9)],
  'work 2': [n(2.5 ** 2 - 0.7 ** 2), n(short(2.5, 0.7))],
  'work 3': [20 / 2, one(short(20, 10)), n((20 * one(short(20, 10))) / 2)],
  'practice 1': [short(10, 6)],
  'practice 2': [one(short(8.6, 4.2))],
  'practice 3': 'Subtract: 9^{2} − 6^{2}',
  'practice 4': [6 ** 2 - 3.5 ** 2, one(short(6, 3.5))],
  'practice 5': [c(9, 12), one(short(12, 9))],
  'practice 6': [c(12, 5), c(12, 5 + 4)],
  'practice 7': [short(25, 7), 30 * short(25, 7)],
  'practice 8': [short(25, 15), 2 * (short(25, 15) + 15)],
  'practice 9': () => {
    const all = [1, 2, 3, 4].flatMap((a) => [1, 2, 3, 4].map((b) => [a, b]));
    const fits = all.filter(([a, b]) => a < b && a * a + b * b === 17);
    assert.equal(fits.length, 1);
    return fits[0];
  },
  'practice 10': 'Yes',
  'practice 11': [short(13, 10 / 2), (10 * short(13, 10 / 2)) / 2],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const [fig, at] of figures(data)) soundFigure(fig, at);
  for (const t of data.sq) {
    assert.ok(Number.isInteger(Math.hypot(t.a, t.b)), t.q);
    if (t.ask === 'b') assert.ok(t.q.includes(`is ${Math.hypot(t.a, t.b)}.`), t.q);
  }
  assert.ok(Math.abs(5.1 ** 2 + 6.8 ** 2 - 8.5 ** 2) < 1e-9);
});
