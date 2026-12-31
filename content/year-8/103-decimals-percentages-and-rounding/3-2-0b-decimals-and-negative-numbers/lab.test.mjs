// The lab "Decimals and negative numbers": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab, slotsOf } from '../../../../tooling/labs/plain-check.mjs';

const near = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
/** "Work out ... ." again from its own words. */
const again = (q) => {
  const v = calc(/^Work out (.+?)\.$/.exec(q.q)[1]);
  const mine = slotsOf(q).at(-1);
  assert.ok(near(v, mine), `${q.q} ${v}`);
  return [mine];
};
/** Only the right option has this value. */
const only = (q, v) =>
  q.options.forEach((o, i) => assert.equal(near(calc(o), v), i === q.a, `${q.q} ${o}`));
/** The right tile of each move is the next line, and there is only one. */
const oneWay = (t) => {
  assert.equal(t.lines.length, t.moves.length + 1);
  t.moves.forEach((tiles, i) =>
    assert.deepEqual(
      tiles.filter((x) => x[1] === '').map((x) => x[0]),
      [t.lines[i + 1]],
    ),
  );
};

const hand = {
  'work 1': (q) => [-45 * 100, 15, ...again(q)],
  'work 2': '−5.6',
  'work 3': (q) => [-12, ...again(q)],
  'practice 1': '−0.66',
  'practice 2': again,
  'practice 3': again,
  'practice 4': again,
  'practice 5': again,
  'practice 6': again,
  'practice 7': again,
  'practice 8': (o) => near(calc(o), -2.4),
  'practice 9': [Math.round(4 / -0.8)],
  'practice 10': '0.09',
  'practice 11': '−0.03',
  'practice 12': '−8 × 0.1',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.sign)
    for (const [sum, place] of t.items) assert.equal(calc(sum) > 0 ? 1 : 0, place, sum);
  for (const t of data.steps) {
    oneWay(t);
    const want = calc(t.lines[0]);
    for (const l of t.lines) assert.ok(near(calc(l), want), l);
    for (const [words, why] of t.moves.flat())
      assert.equal(near(calc(words), want), why === '', words);
  }
  assert.ok(near(0.3 * -40, -12) && near(0.15 * 100, 15));
  only(data.work[1], 8 * -0.7);
  only(data.practice[0], -22 * 0.03);
  only(data.practice[9], (-0.3) ** 2);
  only(data.practice[10], -0.5 * 0.06);
  assert.ok(-8 * 0.1 > -8 * 0.9);
});
