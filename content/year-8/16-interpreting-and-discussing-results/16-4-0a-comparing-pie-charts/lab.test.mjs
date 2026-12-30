// The lab "Pie charts: proportion and number": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

/** The number behind sector i of a pie. */
const part = (p, i, total) => (p.parts[i][1] * total) / 360;

const hand = {
  'work 1': [360 - 150 - 120 - 60],
  'work 3': (q) => [part(q.pic[1].pies[0], 0, 48)],
  'compare 2': (q) => [part(q.pic[1].pies[0], 0, 180), part(q.pic[1].pies[1], 0, 90)],
  'practice 1': (q) => [part(q.pic[1].pies[1], 0, 240)],
  'practice 2': (q) => [part(q.pic[1].pies[1], 1, 240) - part(q.pic[1].pies[0], 1, 180)],
  'practice 4': [(30 / 100) * 200, (45 / 100) * 120],
  'practice 5': [64 / 16],
  'practice 6': [(64 / 100) * 50, (16 / 100) * 400],
  // The choices in words, read and decided one by one.
  'work 2': '[[1/3]]',
  'compare 1': 'It doubled',
  'compare 3': 'Half as many chose Drama in 2026',
  'practice 3': 'The girls',
  'practice 7': 'It stays the same',
  'practice 8': 'A is a bigger proportion',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.deepEqual([(120 / 360) * 180, (120 / 360) * 90], [60, 30]);
  assert.equal((data.angle / 360) * data.a, 60);
  // The total of year 9 that solves each task is one the buttons reach.
  const totals = data.tasks.map((t) => (t.want * 360) / t.angle);
  assert.deepEqual(totals, [240, 120, 480]);
  assert.ok(totals.every((t) => (t - 80) % 40 === 0));
});
