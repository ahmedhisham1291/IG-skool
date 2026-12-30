// The lab "Stem-and-leaf diagrams: the best average": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  checkLab,
  leaves,
  mean,
  median,
  modes,
  numbers,
  sum,
} from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'mean 1': (q) => [sum(leaves(q.pic)), mean(leaves(q.pic))],
  'mean 2': (q) => [mean(leaves(q.pic))],
  'practice 1': (q) => [mean(leaves(q.pic)), median(leaves(q.pic))],
  'practice 2': (q) => [leaves(q.pic).filter((v) => v < 180).length],
  'practice 3': (q) => [leaves(q.pic).filter((v) => v >= 190).length * 10],
  'practice 4': (q) => [mean(leaves(q.pic)), median(leaves(q.pic))],
  // The choices in words, read and decided one by one.
  'mean 3': 'How many values there are',
  'practice 5': 'The median',
  'practice 6': 'The mean',
  'practice 7': 'The mode',
  'practice 8': 'No, most times are much shorter',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.equal(leaves(data.practice[0].pic).length, 10);
  assert.equal(sum(leaves(data.practice[0].pic)), 1800);
  assert.deepEqual(leaves(data.practice[3].pic), numbers(data.practice[4].eq));
  assert.equal(mean(numbers(data.practice[5].eq)), 44);
  assert.deepEqual(modes(numbers(data.practice[7].eq)), [60]);
  assert.equal(median(numbers(data.practice[7].eq)), 21);
  // Each task of the moving value has one place, and the medians are as it says.
  const place = data.tasks.map((t) => t.mean * 5 - sum(data.fixed));
  assert.deepEqual(place, [35, 60, 0]);
  assert.ok(place.every((x) => x >= 0 && x <= data.max));
  assert.deepEqual(
    place.map((x) => median([...data.fixed, x])),
    [17, 17, 16],
  );
});
