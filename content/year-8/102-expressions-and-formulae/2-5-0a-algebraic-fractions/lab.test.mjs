// The lab "Algebraic fractions": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc, filled, onlyOne, same } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab, lcm, slotsOf } from '../../../../tooling/labs/plain-check.mjs';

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
/** "5*x* over 10" and "(4*a* + 3*b*) over 12" as maths. */
const read = (l) => l.replace(/^(?:[^:(*\d]*: |= )/, '').replace(/^(.+) over (.+)$/, '($1) ÷ ($2)');
const asked = (q) => /(?:[Ss]implify|Write) (.+?)(?:\.(?: |$)| in its)/.exec(q.q)[1];
/** Every line that is the whole answer means the same as the question. */
const lines =
  (from = 0, to = undefined) =>
  (q) => {
    for (const l of filled(q).slice(from, to))
      assert.ok(same(read(l), asked(q)), `${q.q} ${read(l)}`);
    return slotsOf(q);
  };
/** The lines before are equations: a fraction written with another denominator. */
const steps = (n) => (q) => {
  for (const l of filled(q).slice(0, n)) {
    const [a, b] = l.split(' = ');
    assert.ok(same(a, read(b)), l);
  }
  return lines(n)(q);
};

const hand = {
  'work 1': steps(1),
  'work 2': steps(2),
  'work 3': steps(1),
  'work 4': lines(),
  'practice 1': (q) => {
    const [a, b] = lines()(q);
    assert.equal(lcm(a, b), a * b);
    return [a, b];
  },
  'practice 2': lines(),
  'practice 3': '[[*np* + 6/4*p*]]',
  'practice 4': (o) => same(o, '[[*x*/2]]'),
  'practice 5': '[[2*x* + 1/3]]',
  'practice 6': (q) => [...lines(0, 1)(q).slice(0, 2), calc(asked(q), { x: 8, y: 6 })],
  'practice 7': lines(),
  'practice 8': lines(),
  'practice 9': lines(),
  'practice 10': '[[*b* + 3*a*/*ab*]]',
  'practice 11': lines(),
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.deepEqual(
    data.bars.map((t) => lcm(t.a[1], t.b[1])),
    [6, 8, 12],
  );
  for (const t of data.bars) assert.ok(t.a[0] / t.a[1] <= 1 && t.b[0] / t.b[1] <= 1);
  for (const t of data.cancel) soundMoves(t, t.lines[0]);
  onlyOne(data.practice[2], '*n* ÷ 4 + 3 ÷ (2*p*)');
  onlyOne(data.practice[4], '(4*x* + 2) ÷ 6');
  onlyOne(data.practice[9], '1 ÷ *a* + 3 ÷ *b*');
});
