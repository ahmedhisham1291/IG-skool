// The lab "Writing equations": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { holdsAt, same } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 2': [4, 1, 6 + 1],
  'work 3': [180, (180 - 30) / 3],
  'practice 1': [(11 + 2) * 3],
  'practice 2': [(5 + 9) * 2],
  'practice 4': [(63 / 7 - 1) / 2],
  'practice 5': [10 - 2, 10 - 2 + 10],
  'practice 6': [(3 * 180) / 6],
  'practice 7': [0, 1, 2].map((k) => (72 - 3) / 3 + k),
  'practice 8': [(55 - 5 - 10) / 4],
  'practice 9': [(4 * 7 - 2 * 4) / 2 - 2],
  // The choices in words, read and decided one by one.
  'work 1': '[[*x*/2]] + 3 = 18',
  'practice 3': '8(*x* − 2) = 40',
  'practice 10': 'Yes, the side is 2 cm',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.equal(2 * (8 + 1), 8 + 10, 'two equal sides');
  assert.equal(10 + 15 + 2 * 15, 55);
  for (const t of data.round) {
    const all = t.sides.map((s) => `(${s[0].replaceAll(t.letter, `*${t.letter}*`)})`).join(' + ');
    const [left, right] = t.then.split(' = ');
    assert.ok(same(all, left), t.then);
    for (const [words, m, b] of t.sides)
      assert.ok(
        same(words.replaceAll(t.letter, `*${t.letter}*`), `${m}*${t.letter}* + ${b}`),
        words,
      );
    assert.ok(t.q.includes(`perimeter is ${right} cm`), t.q);
    const [, x] = new RegExp(`(?<!\\d)\\*${t.letter}\\* = (\\d+)`).exec(t.ok);
    assert.ok(holdsAt(t.then, { [t.letter]: Number(x) }), t.ok);
  }
  const [half, , take] = [data.work[0], null, data.practice[2]];
  assert.ok(holdsAt(half.options[half.a], { x: 30 }));
  assert.ok(holdsAt(take.options[take.a], { x: 7 }));
});
