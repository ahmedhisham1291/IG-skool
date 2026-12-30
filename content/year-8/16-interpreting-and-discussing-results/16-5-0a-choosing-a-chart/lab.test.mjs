// The lab "Choosing a chart: comparing and sharing": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, sum } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'read 1': (q) => [q.pic[1].v[1][0]],
  'read 2': (q) => [q.pic[1].v[0][1] + q.pic[1].v[1][1]],
  'read 3': (q) => [q.pic[1].v[0][1] - q.pic[1].v[1][1]],
  'practice 7': [(12 * 180) / 90],
  // The choices in words, read and decided one by one.
  'practice 1': 'Dual bar chart',
  'practice 2': 'Compound bar chart',
  'practice 3': 'Pie chart',
  'practice 4': 'You can compare the two classes for each club',
  'practice 5': 'There is nothing between Chess and Drama',
  'practice 6': 'In this compound bar chart',
  'practice 8': 'The temperature on five days',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const [a, b] = data.charts[0][2].v;
  assert.deepEqual(data.charts[1][2].v, [a, b], 'the same data in both bar charts');
  assert.deepEqual(
    data.charts[2][2].pies[0].parts.map((p) => p[1]),
    a.map((x) => (x * 360) / sum(a)),
  );
  assert.ok(b[2] > a[2]);
  const totals = a.map((x, i) => x + b[i]);
  assert.deepEqual(totals, [15, 13, 17]);
  assert.equal(a[1], sum(a) / 2);
});
