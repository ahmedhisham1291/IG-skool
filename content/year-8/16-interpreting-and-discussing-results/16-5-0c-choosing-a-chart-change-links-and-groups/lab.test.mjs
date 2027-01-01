// The lab "Choosing a chart: change, links and groups": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, leaves, sum } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'practice 10': 'An infographic',
  'practice 9': 'A Carroll diagram',
  'venn 1': (q) => [q.pic[2][0] + q.pic[3][0]],
  'venn 2': (q) => [30 - q.pic[2][0] - q.pic[3][0] - q.pic[4][0]],
  'practice 4': (q) => [sum(q.pic[1].v.filter((_, i) => q.pic[1].edges[i + 1] <= 60))],
  'practice 7': (q) => [q.pic[1].v[3] - q.pic[1].v[2]],
  'practice 8': [40 - (21 + 25 - 12)],
  // The choices in words, read and decided one by one.
  'venn 3': 'It shows who does both',
  'practice 1': 'Scatter graph',
  'practice 2': 'Stem-and-leaf diagram',
  'practice 3': 'Frequency diagram',
  'practice 5': 'Older people in this group sleep less',
  'practice 6': 'Each dot is another person, so a line means nothing',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const [plant, sleep, eggs, runners] = data.asks.map((a) => a.charts);
  // The pie of the plant is drawn from the same heights.
  const h = plant[0][2].v;
  assert.deepEqual(
    plant[1][2].pies[0].parts.map((p) => p[1]),
    h.map((x) => Math.round((x * 360) / sum(h))),
  );
  assert.deepEqual(
    sleep[0][2].v,
    sleep[1][2].dots.map((d) => d[1]),
  );
  assert.equal(sum(eggs[0][2].v), 40);
  assert.equal(leaves(eggs[1].slice(1)).length, 16);
  const times = leaves(runners[1].slice(1));
  assert.equal(times.length, 8);
  assert.deepEqual(
    [50, 60, 70].map((a) => times.filter((t) => t > a && t <= a + 10).length),
    runners[0][2].v,
  );
});
