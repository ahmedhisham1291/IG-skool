// The lab "Diameter from circumference": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const PI = 3.14;
const round = (x, places = 6) => Math.round(x * 10 ** places) / 10 ** places;
/** The number that is written at the circle. */
const way = (q) => Number(/[\d.]+/.exec(q.pic[1].t)[0]);

const hand = {
  'work 1': (q) => [round(way(q) / PI), round(way(q) / PI / 2)],
  'work 2': (q) => [way(q), way(q) / 2],
  'practice 1': (q) => [round(way(q) / PI)],
  'practice 2': (q) => [way(q)],
  'practice 3': (q) => [round(way(q) / PI / 2)],
  'practice 4': (q) => [way(q) / 2],
  'practice 5': '40 ÷ π',
  'practice 6': (q) => [round((way(q) * 7) / 22)],
  'practice 7': [round(39.25 / PI)],
  'practice 8': [round(20 / PI, 1)],
  'practice 9': [round(31.4 / 20), round(31.4 / 20 / PI)],
  'practice 10': [round(4 * 15.7), round((4 * 15.7) / PI)],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.wire) {
    const steps = round((t.wire / t.pi - t.d) / t.by);
    assert.ok(Number.isInteger(steps) && steps > 0 && t.wire / t.pi <= t.max, t.q);
  }
});
