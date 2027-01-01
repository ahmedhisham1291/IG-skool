// The lab "Planning an investigation": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const row = (q, i) => q.pic[1][i].slice(1).map(Number);
const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;

const hand = {
  'work 1': [24 * 5, (24 * 5 * 2) / 60],
  'work 2': (q) => [mean(row(q, 0)), mean(row(q, 1))],
  'practice 1': (o) => /^(Height|Number of leaves)$/.test(o),
  'practice 2': 'If the pupil has a pet',
  'practice 3': 'Watch the tree and count',
  'practice 4': 'To find questions that are not clear',
  'practice 5': 'How many pupils of our school come by bike?',
  'practice 6': [30 * 6 * 4],
  'practice 7': 'Use the records of a weather station',
  'practice 8': (o) => /How far|get up/.test(o),
  'practice 9': [60 / 3],
  'practice 10': 'Write the question',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  // Data that a question needs have no reason to leave them out, all other data have one.
  for (const t of data.plan) {
    const needed = new Set(t.asks.flatMap(([, list]) => list));
    t.data.forEach(([name, reason], i) => assert.equal(needed.has(i), reason === '', name));
  }
});
