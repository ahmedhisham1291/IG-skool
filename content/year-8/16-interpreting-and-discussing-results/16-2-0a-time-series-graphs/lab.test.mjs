// The lab "Time series graphs: draw and read": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, range } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'read 1': (q) => [q.pic[1].v[1]],
  'practice 1': (q) => [q.pic[1].v[3]],
  'practice 6': (q) => [(q.pic[1].v[2] + q.pic[1].v[3]) / 2],
  'practice 7': [40 - 29, 40 * 0.8],
  'practice 8': [(35 / 5) * 2, (35 / 5) * 3],
  // The choices in words, read and decided one by one.
  'read 2': '2025 and 2026',
  'read 3': '2024 and 2025',
  'read 4': 'The number grows',
  'practice 2': 'February and March',
  'practice 3': 'July and August',
  'practice 4': 'It falls to July, then rises again',
  'practice 5': '2020 to 2024',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const steps = (v) => v.slice(1).map((x, i) => x - v[i]);
  const bikes = steps(data.read[0].pic[1].v);
  assert.equal(bikes.indexOf(Math.max(...bikes)), 4);
  assert.equal(bikes.filter((s) => s === 0).length, 1);
  assert.equal(bikes[3], 0);
  const skates = steps(data.practice[0].pic[1].v);
  assert.equal(skates.indexOf(Math.min(...skates)), 1);
  const v = data.practice[0].pic[1].v;
  assert.deepEqual(
    v.slice(1).flatMap((x, i) => (x === 3 * v[i] ? [i] : [])),
    [6],
    'only July to August is three times',
  );
  const price = steps(data.practice[4].pic[1].v).map(Math.abs);
  assert.equal(price.indexOf(Math.max(...price)), 4);
  assert.deepEqual(data.want, data.table[1].slice(1));
  assert.equal(range(data.want), 25);
});
