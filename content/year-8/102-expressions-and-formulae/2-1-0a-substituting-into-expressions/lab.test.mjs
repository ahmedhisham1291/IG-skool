// The lab "Substituting into expressions": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc, holdsAt, proved, same } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab, slotsOf } from '../../../../tooling/labs/plain-check.mjs';

/** Only the right tile of each move means the same as the task. */
const soundMoves = (t, meaning) => {
  assert.equal(t.lines.length, t.moves.length + 1);
  for (const l of t.lines) assert.ok(same(l, meaning), `${t.q} ${l}`);
  t.moves.forEach((tiles, i) =>
    tiles.forEach(([words, why]) => {
      assert.equal(why === '', words === t.lines[i + 1], words);
      assert.equal(why === '', same(words, meaning), words);
    }),
  );
};
const minus = (v) => (v < 0 ? `(−${-v})` : String(v));
const pairs = (o) => Object.fromEntries(o.split(', ').map((p) => [p[1], calc(p.split(' = ')[1])]));

const hand = {
  'work 1': proved,
  'work 2': (q) => [(-6 + 14) / 2, 3 * -5, proved(q).at(-1)],
  'work 3': [calc('5*x*^{2}', { x: 2 }), calc('(5*x*)^{2}', { x: 2 })],
  'practice 1': proved,
  'practice 2': proved,
  'practice 3': proved,
  'practice 4': proved,
  'practice 5': '−27 + 3 = −24',
  'practice 6': (o) => holdsAt('*x*^{2} + *y* = 20', pairs(o)),
  'practice 7': proved,
  'practice 8': [(3 * 8) / 2 + 1, 2 * (8 - 1)],
  'practice 9': (o) => !holdsAt(o, { x: 3 }),
  'practice 10': proved,
  'practice 11': (q) =>
    /that (.+) = (.+) when/
      .exec(q.q)
      .slice(1)
      .map((t) => calc(t, { a: -3, b: 2 })),
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.order) {
    const [, what, when] = /^Find (.+) when (.+)\.$/.exec(t.q);
    const at = pairs(when.replace(' and ', ', '));
    assert.equal(calc(what, at), calc(t.lines[0]), t.q);
    assert.ok(t.lines[0].includes(minus(Math.min(...Object.values(at)))), t.lines[0]);
    soundMoves(t, t.lines[0]);
  }
  assert.equal((-3) ** 3 - -3, -24);
  assert.equal(slotsOf(data.work[2]).length, 2);
});
