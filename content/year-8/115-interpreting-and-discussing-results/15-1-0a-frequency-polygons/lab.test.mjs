// The lab "Frequency polygons": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, numbers, sum } from '../../../../tooling/labs/plain-check.mjs';

/** The rows of a table without its head: [[from, to], numbers]. */
const rows = (q) => q.pic[1].slice(1).map((r) => [numbers(r[0]), r.slice(1)]);

const hand = {
  'work 1': (q) => rows(q).map(([[a, b]]) => (a + b) / 2),
  'work 2': (q) => [sum(rows(q)[1][0]) / 2, rows(q)[1][1][0]],
  'work 3': (q) => [sum(rows(q).map((r) => r[1][0]))],
  'practice 1': (q) => [q.pic[1].v[q.pic[1].edges.indexOf(20)]],
  'practice 2': (q) => {
    const all = rows(q);
    const under = all.filter(([[, b]]) => b <= 14);
    return [(100 * sum(under.map((r) => r[1][0]))) / sum(all.map((r) => r[1][0]))];
  },
  'practice 4': (q) => [numbers(q.eq).filter((t) => t > 10 && t <= 20).length],
  'practice 6': (q) => q.pic[1].v.map(sum),
  'practice 8': (q) => [rows(q)[2][1][0] + rows(q)[3][1][0], (120 + 140) / 2],
  'practice 10': [3.7 - 0.1, 3.7 + 0.1].map((v) => Number(v.toFixed(1))),
  // The choices in words, read and decided one by one.
  'practice 3': 'No, 11 is only the middle of the class',
  'practice 5': 'Tuesday',
  'practice 7': 'Compare 25% with 37.5%',
  'practice 9': 'No, you need the list of all the masses',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.points) {
    assert.equal(t.chart.v.length, t.chart.edges.length - 1);
    assert.ok(t.chart.v.every((v) => v <= t.chart.max));
  }
  const top = (v) => v.indexOf(Math.max(...v));
  const [tuesday, saturday] = data.practice[4].pic[1].v;
  assert.ok(top(tuesday) > top(saturday));
  assert.equal(sum(tuesday), sum(saturday), 'a fair comparison');
  assert.equal((100 * 10) / 40, 25);
  assert.equal((100 * 30) / 80, 37.5);
});
