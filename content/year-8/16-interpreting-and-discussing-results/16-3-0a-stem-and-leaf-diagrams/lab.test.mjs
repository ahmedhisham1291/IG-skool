// The lab "Stem-and-leaf diagrams: build and read": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, leaves, median, modes, range } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'read 1': (q) => [Math.min(...leaves(q.pic)), Math.max(...leaves(q.pic))],
  'read 2': (q) => modes(leaves(q.pic)),
  'read 3': (q) => [median(leaves(q.pic)), range(leaves(q.pic))],
  'practice 1': (q) => [leaves(q.pic).length],
  'practice 2': (q) => [leaves(q.pic).filter((v) => v > 30).length],
  'practice 3': (q) => modes(leaves(q.pic)),
  'practice 4': (q) => [median(leaves(q.pic))],
  'practice 5': (q) => [range(leaves(q.pic))],
  'practice 6': (q) => [Math.max(...leaves(q.pic))],
  'practice 7': (q) => [
    leaves(q.pic).filter((v) => v < 120).length,
    leaves(q.pic).filter((v) => v > 120).length,
  ],
  'practice 8': (q) => [median(leaves(q.pic))],
  // The choices in words, read and decided one by one.
  'practice 9': 'The leaves of 2 are not in order',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const q of [...data.read, ...data.practice.slice(0, 8)]) {
    const v = leaves(q.pic);
    assert.deepEqual(
      v,
      [...v].sort((a, b) => a - b),
      `${q.q} is in order`,
    );
  }
  assert.ok(data.values.every((v) => data.stems.includes(Math.floor(v / 10))));
});
