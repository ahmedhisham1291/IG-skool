// The lab "Frequency diagrams: counted data": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, numbers, sum } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'read 1': (q) => [q.pic[1].v[2]],
  'read 2': (q) => [q.pic[1].v[1] - q.pic[1].v[4]],
  'read 3': (q) => [sum(q.pic[1].v)],
  'practice 1': (q) => [q.pic[1].v[3]],
  'practice 2': (q) => [sum(q.pic[1].v.slice(2))],
  'practice 7': (q) => [numbers(q.eq).filter((n) => n >= 10 && n <= 19).length],
  // The choices in words, read and decided one by one.
  'practice 3': 'No, the diagram does not show it',
  'practice 4': 'The days add up to 32',
  'practice 5': 'We cannot know',
  'practice 6': '0–4, 5–9, 10–14',
  'practice 8': 'Because there is no number of umbrellas between 4 and 5',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const table = data.practice[3].pic[1];
  assert.equal(sum(table[1].slice(1)), 32);
  assert.equal(sum(data.practice[0].pic[1].v), 30, 'June has 30 days');
  const inClass = data.classes.map(([a, b]) => data.values.filter((v) => v >= a && v <= b).length);
  assert.deepEqual(inClass, [3, 6, 3]);
  assert.deepEqual(data.want, data.table[1].slice(1));
});
