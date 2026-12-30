// The lab "Using statistics: choose the average": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  checkLab,
  mean,
  median,
  modes,
  numbers,
  sum,
} from '../../../../tooling/labs/plain-check.mjs';

/** Every value of a frequency table, one by one. */
const spread = ([head, row]) =>
  row.slice(1).flatMap((n, i) => Array.from({ length: n }, () => head[i + 1]));

const hand = {
  'table 1': (q) => [spread(q.pic[1]).length, sum(spread(q.pic[1]))],
  'table 2': (q) => [mean(spread(q.pic[1])), ...modes(spread(q.pic[1]))],
  'table 3': (q) => [median(spread(q.pic[1]))],
  'practice 1': (q) => {
    const v = numbers(q.eq);
    return [...modes(v), median(v), mean(v)];
  },
  'practice 4': (q) => [mean(spread(q.pic[1]))],
  // The choices in words, read and decided one by one.
  'practice 2': 'There is no mode',
  'practice 3': 'The median, 70',
  'practice 5': '1 star, but 18 people gave 4 or 5',
  'practice 6': 'A',
  'practice 7': 'The mode',
  'practice 8': 'The women are younger on average, and less varied',
  'practice 9': 'No, most values are higher than 40',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.deepEqual(modes(numbers(data.practice[1].eq)), []);
  const wages = numbers(data.practice[2].eq);
  assert.deepEqual([mean(wages), median(wages), ...modes(wages)], [100, 70, 50]);
  const stars = data.practice[3].pic[1];
  const b = spread([stars[0], stars[2]]);
  assert.deepEqual([b.length, mean(b), ...modes(b)], [40, 2.9, 1]);
  assert.equal(b.filter((s) => s >= 4).length, 18);
  assert.equal(median(spread(stars)), 3.5);
  const swims = numbers(data.practice[8].eq);
  assert.deepEqual([mean(swims), ...modes(swims)], [49, 40]);
  assert.deepEqual(data.order.map(median), [7, 5.5, 9.5]);
  assert.ok([48, 31].every((r, i) => r === [65 - 17, 50 - 19][i]));
});
