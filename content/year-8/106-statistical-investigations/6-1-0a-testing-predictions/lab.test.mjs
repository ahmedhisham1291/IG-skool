// The lab "Testing predictions": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const total = (list) => list.reduce((a, b) => a + b, 0);
const mean = (list) => total(list) / list.length;
const percent = (part, all) => (part * 100) / all;

const hand = {
  'work 1': (q) => q.pic[1].slice(1).map((row) => mean(row.slice(1).map(Number))),
  'work 2': [240 / 3, percent(90, 240)],
  'work 3': 'Five pupils from every class, names drawn',
  'work 4': (o) => !o.includes('phone'),
  'practice 1': 'Pupils who walk to school arrive earlier than pupils who come by car',
  'practice 2': 'The hours of sleep of 30 cats and 30 dogs',
  'practice 3': (o) => ['Height', 'Length of the jump'].includes(o),
  'practice 4': (q) => q.pic[1].map((row) => mean(row.slice(1).map(Number))),
  'practice 5': 'The data support it, but the groups are small',
  'practice 6': 'Measure it with a tape, over the clothes',
  'practice 7': 'Change question 3, then try it again',
  'practice 8': 'All 15-year-olds in the world do 70 minutes',
  'practice 9': 'They support it: the difference is tiny',
  'practice 10': 'Somebody who sleeps at least 8 hours',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  // The means of the two groups, after the trial and after all of them.
  const means = data.gather.map((t) => [
    t.v.map((all) => mean(all.slice(0, t.by))),
    t.v.map((all) => mean(all)),
  ]);
  assert.deepEqual(means, [
    [
      [14, 19],
      [15, 19],
    ],
    [
      [9, 6],
      [7, 7],
    ],
  ]);
  for (const t of data.gather) {
    assert.equal(t.v[0].length, t.v[1].length);
    assert.equal(t.v[0].length % t.by, 0);
    for (const x of t.v.flat()) assert.ok(x > t.lo && x < t.hi, t.q);
    assert.equal(t.tiles.filter((tile) => !tile[1]).length, 1, t.q);
  }
  assert.ok(90 > 240 / 3);
  assert.ok(14.1 < 14.6);
  for (const t of data.kinds) for (const [, group] of t.items) assert.ok(t.groups[group], t.q);
});
