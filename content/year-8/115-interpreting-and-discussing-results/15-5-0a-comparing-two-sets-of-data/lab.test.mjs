// The lab "Comparing two sets of data": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, median, sum } from '../../../../tooling/labs/plain-check.mjs';

/** The values of one side: the stem, then the leaf; `unit` is what one leaf step is worth. */
const side = (q, name, unit = 1) =>
  q.pic[1].stems.flatMap((s, i) =>
    q.pic[1][name][i].map((l) =>
      Number(((s * 10 ** String(l).length + Number(l)) * unit).toFixed(6)),
    ),
  );

const hand = {
  'read 6': 'A Venn diagram for each group',
  'read 5': 'It is measured: make classes, then two frequency polygons',
  'read 4': 'A two-way table',
  'read 1': (q) => q.pic[1].v.map(sum),
  'read 2': [24 / 4, 40 / 4],
  'read 3': (q) => [0, 1].map((i) => sum(q.pic[1].v.map((part) => part[i]))),
  'practice 2': [(60 * 90) / 360, (100 * 90) / 360],
  'practice 3': [(100 * 18) / 45, (100 * 21) / 60],
  'practice 6': (q) => [median(side(q, 'left')), median(side(q, 'right'))],
  'practice 10': [(100 * 30) / 300, (100 * 20) / 100],
  // The choices in words, read and decided one by one.
  'practice 1': 'Two lines over time on one grid',
  'practice 4': 'The two groups cannot be compared',
  'practice 5': 'A: 0 to 10, B: 20 to 30',
  'practice 7': 'A',
  'practice 8': 'Test 1 went better, and its results are closer together',
  'practice 9': 'Two frequency polygons',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  // Both charts of a task show the same data.
  const { charts, asks } = data.look;
  const [e, f] = charts[0][2].v;
  assert.deepEqual(
    charts[1][2].v,
    e.map((n, i) => [(100 * n) / sum(e), (100 * f[i]) / sum(f)]),
  );
  assert.equal(f[1] - e[1], 8);
  const inClasses = (v, edges) =>
    edges.slice(1).map((end, i) => v.filter((x) => x >= edges[i] && x < end).length);
  const [leaves, polygons] = asks[2].charts.map((c) => c[2]);
  const teams = ['left', 'right'].map((name) => side({ pic: ['', leaves] }, name));
  assert.deepEqual(teams.map(median), [25, 23]);
  assert.deepEqual(
    polygons.v,
    teams.map((t) => inClasses(t, polygons.edges)),
  );
  const [heights, scatter] = asks[3].charts.map((c) => c[2]);
  assert.deepEqual(
    heights.v,
    [0, 1].map((k) =>
      inClasses(
        scatter.dots.map((p) => p[k]),
        heights.edges,
      ),
    ),
  );
  for (const a of asks) assert.equal(a.why[a.a], '');
  const [a, b] = data.practice[4].pic[1].v;
  assert.equal(a.indexOf(Math.max(...a)), 0);
  assert.equal(b.indexOf(Math.max(...b)), 2);
});
