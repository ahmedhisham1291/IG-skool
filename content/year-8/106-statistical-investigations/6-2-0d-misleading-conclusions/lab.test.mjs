// The lab "Misleading conclusions": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const total = (list) => list.reduce((a, b) => a + b, 0);
const mean = (list) => total(list) / list.length;
const percent = (part, all) => (part * 100) / all;
const PRICES = [2, 3, 3, 4, 28];

const hand = {
  'work 1': (q) => {
    const { v, min } = q.pic[1];
    return [(v[1] - min) / (v[0] - min), v[1] - v[0]];
  },
  'work 2': [mean(PRICES), PRICES[2], PRICES.filter((p) => p > mean(PRICES)).length],
  'practice 1': [0.8 * 5],
  'practice 2': 'Sunny weather can cause both',
  'practice 3': 'It is true, but it is only 2 more',
  'practice 4': [0.5 * 40, 0.25 * 200],
  'practice 5': 'That it got 4 times as good',
  'practice 6': [30 * 2 * 2, 60],
  'practice 7': 'The last steps are 2 years, not 10',
  'practice 8': 'It was so on this Tuesday. She must count on more Tuesdays',
  'practice 9': (o) => /^(How|What|Who) /.test(o),
  'practice 10': [percent(30, 50), percent(60, 100)],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  // The window tells one story, all of the data another one.
  for (const { chart, from, q } of data.window) {
    const end = chart.v.at(-1);
    assert.equal(chart.v.length, chart.names.length);
    assert.ok((end - chart.v[from]) * (end - chart.v[0]) < 0, q);
    assert.ok(Math.max(...chart.v) <= chart.max);
  }
  assert.deepEqual(data.window[0].chart.v.slice(4), [60, 55, 50]);
  assert.equal(data.window[1].chart.v[5] * 2, data.window[1].chart.v[0]);
  for (const t of data.icon) {
    const side = Math.sqrt(t.v[1] / t.v[0]);
    assert.ok(Number.isInteger(side) && Number.isInteger((side * side - side) / t.by), t.q);
    assert.ok(t.q.includes(`${side * side} times`), t.q);
  }
  const { v, min } = data.practice[4].pic[1];
  assert.equal((v[1] - min) / (v[0] - min), 4);
  const [years, visitors] = data.practice[6].pic[1].map((r) => r.slice(1).map(Number));
  for (let i = 1; i < 5; i += 1)
    assert.equal((visitors[i] - visitors[i - 1]) / (years[i] - years[i - 1]), 10);
});
