// The lab "Trapezium: easy order, estimates and units": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, sum } from '../../../../tooling/labs/plain-check.mjs';

const round = (v) => Math.round(v * 1e6) / 1e6;
/** The area inside a line of corners, measured without a formula for the shape. */
const measured = (p) =>
  Math.abs(
    p.reduce((t, [x, y], i) => t + x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * y, 0),
  ) / 2;
/** A trapezium, measured from its corners. */
const area = ({ a, b, h, k = (b - a) / 2 }) =>
  measured([
    [0, 0],
    [b, 0],
    [k + a, h],
    [k, h],
  ]);

const hand = {
  'estimate 1': (q) => [q.pic[1].a, q.pic[1].b, q.pic[1].h].map((v) => Number(v.toPrecision(1))),
  'estimate 2': [((8 + 10) / 2) * 6],
  'units 1': (q) => [area(q.pic[1])],
  'units 2': [15 * 10 * 10],
  'practice 1': (q) => [area(q.pic[1])],
  'practice 4': [(2 * (3600 / 100)) / (5 + 7)],
  'practice 5': (q) => [sum(q.pic[1].polys.map((p) => measured(p[0])))],
  'practice 6': (q) => [sum(q.pic[1].polys.map((p) => measured(p[0])))],
  'practice 8': [round(((0.6 + 0.8) / 2) * 0.5)],
  'practice 9': [540 / 18],
  'practice 10': () => {
    assert.equal(round(((3.8 + 6.2) / 2) * 4.9), 24.5);
    return [((4 + 6) / 2) * 5];
  },
  // The choices in words, read and decided one by one.
  'estimate 3': 'The half was forgotten',
  'practice 2': 'The half was taken twice',
  'practice 3': '14.5 cm²',
  'practice 7': '[[1/4]] m²',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.equal(round(area(data.estimate[0].pic[1])), 59.295);
  assert.equal(round(2 * area(data.estimate[0].pic[1])), 118.59);
  assert.equal(area(data.practice[1].pic[1]), 40);
  assert.equal(round(area(data.practice[2].pic[1])), 14.5);
  assert.equal(area(data.practice[3].pic[1]), 36);
  assert.equal(area(data.practice[6].pic[1]), 0.25);
  for (const t of data.halves) {
    const s = t.a + t.b;
    const best = s % 2 === 0 ? 'sum' : t.h % 2 === 0 ? 'height' : 'end';
    assert.equal(t.best, best);
  }
  assert.deepEqual(data.halves.map(area), [36, 30, 22.5]);
});
