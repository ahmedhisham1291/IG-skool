// The lab "Using statistics: the mean and the range": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, mean, numbers, range, sum } from '../../../../tooling/labs/plain-check.mjs';

/** The two lists of a line such as "A: 1, 2 B: 3, 4". */
const teams = (eq) => eq.split('\n').map((t) => numbers(t));

const hand = {
  'compare 1': (q) => teams(q.eq).map(mean),
  'compare 2': (q) => teams(q.eq).map(range),
  'practice 1': [240 / 10, 322 / 14],
  'practice 3': [45 - 22, 62 - 44],
  'practice 4': (q) => teams(q.eq).map(mean),
  'practice 6': (q) => [mean(numbers(q.eq)), range(numbers(q.eq))],
  'practice 7': [5 * 8 - (6 + 9 + 7 + 10)],
  // The choices in words, read and decided one by one.
  'compare 3': 'B',
  'practice 2': 'Arabic',
  'practice 5': 'Ali is better on average, Sara is more consistent',
  'practice 8': 'They are the same on average',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.deepEqual(teams(data.practice[3].eq).map(range), [6, 2]);
  const rows = data.practice[1].pic[1].slice(1);
  assert.deepEqual(
    rows.map((r) => r[3]),
    [22, 31, 44],
  );
  // The bars can be made level with whole goals.
  assert.deepEqual(
    data.level.map((l) => mean(l.v)),
    [4, 3],
  );
  assert.deepEqual(
    data.level.map((l) => sum(l.v)),
    [16, 15],
  );
});
