// The lab "A change as a percentage": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const round = (x, places = 6) => Math.round(x * 10 ** places) / 10 ** places;
/** The change as a percentage of the start. */
const change = (from, to, places = 6) => round((Math.abs(to - from) / from) * 100, places);
const row = (q) => q.pic[1][1].slice(1).map(Number);

const hand = {
  'work 1': [200 - 160, change(160, 200)],
  'work 2': [round(6.5 - 5.2), change(6.5, 5.2)],
  'practice 1': [change(20, 23)],
  'practice 2': [change(400, 372)],
  'practice 3': [change(50, 125)],
  'practice 4': '100%',
  'practice 5': 'He must divide by 80',
  'practice 6': 'A',
  'practice 7': [change(90, 30, 1)],
  'practice 8': [change(25, 50), change(50, 25)],
  'practice 9': [change(8.5, 10.2)],
  'practice 10': (q) => [change(row(q)[0], row(q)[1]), change(row(q)[1], row(q)[2])],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.shift) {
    const end = (t.old * (100 + t.want)) / 100;
    assert.ok(Number.isInteger((end - t.old) / t.by) && end <= t.max && end >= 0, t.q);
  }
  assert.ok(change(80, 100) === 25 && change(40, 50) > change(200, 220) && change(30, 60) === 100);
});
