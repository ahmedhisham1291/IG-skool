// The lab "Frequency diagrams: measured data": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, numbers, sum } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'ends 1': (t) => t > 5 && t <= 10,
  'ends 2': (t) => t >= 5 && t < 10,
  'practice 2': (q) => [sum(q.pic[1].v.filter((_, i) => q.pic[1].edges[i] >= 1.6))],
  'practice 3': (q) => [sum(q.pic[1].v)],
  'practice 6': (q) => [sum(q.pic[1].v.filter((_, i) => q.pic[1].edges[i] >= 20))],
  'practice 7': (q) => [numbers(q.eq).filter((n) => n >= 10 && n < 15).length],
  'practice 8': (q) => [numbers(q.eq).filter((n) => n >= 15).length],
  // The choices in words, read and decided one by one.
  'ends 3': '4.5 minutes is in no class',
  'practice 1': '1.4 < *h* ⩽ 1.6',
  'practice 4': 'No, 1 is not in the class',
  'practice 5': 'It is possible, but we cannot know',
  'practice 9': 'The bars must touch',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const inClass = data.classes.map(([a, b]) => data.values.filter((v) => v > a && v <= b).length);
  assert.deepEqual(inClass, [3, 4, 3, 2]);
  assert.equal(sum(inClass), data.values.length);
  assert.deepEqual(data.want, data.table[1].slice(1));
  assert.equal(sum(data.want), 22);
});
