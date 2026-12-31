// The lab "Two-sided inequalities": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { holdsAt, lineSays, sameRange } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

/** The integers that fit the inequality in the question. */
const inside = (q) => {
  const [says, letter] = /−?[\d.]+ [<≤] \*([a-z])\* [<≤] −?\d+(?:\.\d+)?/.exec(q.q);
  const all = Array.from({ length: 121 }, (_, i) => i - 60);
  return all.filter((v) => holdsAt(says, { [letter]: v }));
};
const ends = (q) => [inside(q)[0], inside(q).at(-1)];

const hand = {
  'read 2': ends,
  'practice 2': (q) => [inside(q).length],
  'practice 4': ends,
  'practice 5': ends,
  'practice 8': (q) => [inside(q).at(-1)],
  'practice 9': [4, 5, 6, 7, 8, 9].filter((n) => !(n >= 4.25 && n < 8.5)),
  // The choices in words, read and decided one by one.
  'read 1': '3 ≤ *x* < 7',
  'read 3': '*x* is at least 0 and less than 5',
  'practice 1': '−14 < *x* ≤ −10',
  'practice 3': '−2, −1, 0, 1, 2',
  'practice 6': '0.5 < *x* ≤ 3.5',
  'practice 7': '5 ≤ *m* < 12',
  'practice 10': 'None',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const reads = (q) =>
    q.options.forEach((o, i) =>
      assert.equal(sameRange(o, lineSays(q.pic[1], 'x'), 'x'), i === q.a, `${q.q} ${o}`),
    );
  for (const t of data.fits) {
    assert.ok(sameRange(t.eq, lineSays(t, t.letter), t.letter), t.eq);
    if (t.join) assert.ok(sameRange(t.join, t.eq, t.letter), t.join);
    const all = Array.from({ length: t.to - t.from + 1 }, (_, i) => t.from + i);
    const good = all.filter((v) => t.eq.split(' and ').every((s) => holdsAt(s, { [t.letter]: v })));
    assert.ok(good.length > 2 && good.length < all.length);
  }
  for (const q of [data.read[0], data.practice[0], data.practice[5]]) reads(q);
  const list = data.practice[2];
  assert.equal(list.options[list.a].replaceAll('−', '-'), inside(list).join(', '));
  assert.deepEqual(inside(data.practice[9]), []);
});
