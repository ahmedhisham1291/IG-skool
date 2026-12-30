// The lab "Time series graphs: compare and estimate": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, range } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'between 1': (q) => [(q.pic[1].v[1] + q.pic[1].v[2]) / 2],
  'between 2': (q) => [q.pic[1].v[0] - q.pic[1].v[1], q.pic[1].v[3] - q.pic[1].v[4]],
  'practice 2': [41 - 25],
  'practice 6': [21 - -12, 16 - 4],
  'practice 8': [(-9 + 1) / 2],
  // The choices in words, read and decided one by one.
  'between 3': 'It cools more and more slowly',
  'predict 1': 'Autumn (A)',
  'predict 2': 'About 370 thousand',
  'predict 3': 'Because something new can change the trend',
  'practice 1': '2022',
  'practice 3': 'It falls quickly, then more slowly',
  'practice 4': 'Probably not: they need 6 more, and gained 3 or 4 a year',
  'practice 5': 'They will probably stay',
  'practice 7': 'South',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const [north, south] = data.towns.v;
  assert.deepEqual([range(north), range(south)], [33, 12]);
  assert.deepEqual([north[1], north[2]], [-9, 1]);
  const gap = north.map((n, i) => n - south[i]);
  assert.deepEqual(
    gap.flatMap((g, i) => (g === 0 ? [i] : [])),
    data.tasks[0].at,
  );
  const size = gap.map(Math.abs);
  assert.deepEqual(
    size.flatMap((g, i) => (g === Math.max(...size) ? [i] : [])),
    data.tasks[1].at,
  );
  assert.deepEqual(
    gap.flatMap((g, i) => (g === Math.max(...gap) ? [i] : [])),
    data.tasks[2].at,
  );
  assert.deepEqual([size[0], gap[6]], [28, 17]);
  const [reds, blues] = data.practice[0].pic[1].v;
  assert.deepEqual(
    reds.flatMap((r, i) => (r === blues[i] ? [2018 + i] : [])),
    [2022],
  );
  assert.deepEqual([reds.at(-1), blues.at(-1)], [41, 25]);
});
