// The lab "Finding the hypotenuse": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { same } from '../../../../tooling/labs/algebra-check.mjs';
import { figures, long, soundFigure } from '../../../../tooling/labs/angle-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const one = (v) => Math.round(v * 10) / 10;
/** The hypotenuse. */
const c = (a, b) => Math.hypot(a, b);
const right = (o) => {
  const [a, b, h] = o.split(', ').map(Number);
  return a * a + b * b === h * h;
};

const hand = {
  'work 1': [5 ** 2 + 7 ** 2, one(c(5, 7))],
  'work 2': [20 ** 2 + 15 ** 2, c(20, 15)],
  'work 3': [1 + 1, 2 + 1, 3 + 1, 2],
  'practice 1': [c(15, 8)],
  'practice 2': '*c*',
  'practice 3': [one(c(9.6, 7.5))],
  'practice 4': '√13 cm',
  'practice 5': [c(80, 60)],
  'practice 6': [90 + 40, one(c(90, 40)), one(90 + 40 - one(c(90, 40)))],
  'practice 7': [one(c(10, 10))],
  'practice 8': '√(2*x*^{2})',
  'practice 9': '*d* = √(*x*^{2} + *y*^{2})',
  'practice 10': right,
  'practice 11': [c(3, 4)],
  'practice 12': [7 - 1, 10 - 2, c(7 - 1, 10 - 2)],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const [fig, at] of figures(data)) soundFigure(fig, at);
  for (const t of data.sq) {
    assert.ok(Number.isInteger(Math.hypot(t.a, t.b)), t.q);
    if (t.ask === 'b') assert.ok(t.q.includes(`is ${Math.hypot(t.a, t.b)}.`), t.q);
  }
  const { p } = data.work[2].pic[1];
  ['C', 'D', 'E'].forEach((k, i) => assert.ok(Math.abs(long(p.A, p[k]) - Math.sqrt(i + 2)) < 0.01));
  data.practice[3].options.forEach((o, i) => assert.equal(o === '√13 cm', i === 1 && 4 + 9 === 13));
  data.practice[7].options.forEach((o, i) =>
    assert.equal(same(o, '√(*x*^{2} + *x*^{2})'), i === data.practice[7].a, o),
  );
});
