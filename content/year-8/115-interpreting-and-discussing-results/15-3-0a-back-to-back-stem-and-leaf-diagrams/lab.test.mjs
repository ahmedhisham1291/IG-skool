// The lab "Back-to-back stem-and-leaf diagrams": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  checkLab,
  mean,
  median,
  modes,
  range,
  sum,
} from '../../../../tooling/labs/plain-check.mjs';

/** The values of one side: the stem, then the leaf; `unit` is what one leaf step is worth. */
const side = (q, name, unit = 1) =>
  q.pic[1].stems.flatMap((s, i) =>
    q.pic[1][name][i].map((l) =>
      Number(((s * 10 ** String(l).length + Number(l)) * unit).toFixed(6)),
    ),
  );

const hand = {
  'read 1': (q) => [Math.min(...side(q, 'left'))],
  'read 2': (q) => [median(side(q, 'left')), median(side(q, 'right'))],
  'practice 1': (q) => [Math.min(...side(q, 'left', 0.1))],
  'practice 2': (q) => [median(side(q, 'left', 0.1)), median(side(q, 'right', 0.1))],
  'practice 4': (q) => [range(side(q, 'left')), range(side(q, 'right'))],
  'practice 5': (q) => [mean(side(q, 'left'))],
  'practice 6': (q) => {
    const all = side(q, 'left');
    return [(100 * all.filter((g) => g < 700).length) / all.length];
  },
  'practice 8': [168 - 33],
  'practice 9': [2 * 145 - 144],
  // The choices in words, read and decided one by one.
  'read 3': 'More visitors in May on average, and the spread is nearly the same',
  'practice 3': '9 7 5 2 | 3',
  'practice 7': 'The mode',
  'practice 10': 'Middle, it sells more on an average day',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const [first, both] = data.read;
  assert.equal(side(both, 'left').length, 9);
  assert.equal(side(both, 'right').length, 9);
  assert.equal(range(side(first, 'left')), 25);
  assert.equal(range(side(first, 'right')), 28);
  // Leaves are written from the stem outwards, so each side goes up.
  for (const q of [...data.read, ...data.practice].filter((x) => x.pic))
    for (const name of ['left', 'right']) {
      const v = side(q, name);
      assert.deepEqual(
        v,
        [...v].sort((a, b) => a - b),
        q.q,
      );
    }
  const { values, stems, right } = data.build;
  assert.deepEqual(
    values,
    [...values].sort((a, b) => a - b),
  );
  assert.ok(values.every((v) => stems.includes(Math.floor(v / 10))));
  assert.equal(right.flat().length, 10);
  assert.deepEqual(modes(values), [24]);
  assert.equal(side(data.practice[1], 'left').length, 7);
  assert.equal(side(data.practice[1], 'right').length, 7);
  assert.equal(side(data.practice[5], 'left').length, 10);
  assert.equal(sum(side(data.practice[4], 'left')), 132);
});
