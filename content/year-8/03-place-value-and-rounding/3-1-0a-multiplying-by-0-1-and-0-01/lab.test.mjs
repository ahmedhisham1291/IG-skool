// The lab "Multiplying by 0.1 and 0.01": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const tidy = (v) => Number(v.toPrecision(12));
/** "Work out 84 × 0.1.": the sum in the question. */
const said = (q) => [tidy(calc(/^Work out (.+?)\.$/.exec(q.q)[1]))];
/** The sum with its gap filled has to be true, and only for the right option. */
const gap = (q) =>
  q.options.forEach((o, i) => {
    const [left, right] = q.eq.replace('?', o).split(' = ');
    assert.equal(tidy(calc(left)) === tidy(calc(right)), i === q.a, `${q.eq} ${o}`);
  });
/** The place table shows every digit before and after the move. */
const moves = (list) =>
  list.forEach((t) => {
    const v = tidy(calc(`${t.n} ${t.op} ${t.by}`));
    assert.ok(t.q.includes(`${t.n} ${t.op} ${t.by}`) && t.ok.includes(String(v)), t.ok);
    for (const x of [Number(t.n), v])
      assert.ok(x < 10 ** (t.hi + 1) && Number.isInteger(tidy(x * 10 ** -t.lo)), `${t.q} ${x}`);
  });

const hand = {
  'work 1': [1 / 0.1, tidy(63 * 0.1)],
  'work 2': [tidy(2.36 * 100), tidy(23.6 * 0.01)],
  'work 3': [tidy(0.01 * 195), 0.01 * 100],
  'practice 1': said,
  'practice 2': said,
  'practice 3': said,
  'practice 4': said,
  'practice 5': '0.01',
  'practice 6': (t) => tidy(calc(t)) === 5.3,
  'practice 7': [tidy(8.5 * 0.1), tidy(8.5 - 8.5 * 0.1)],
  'practice 8': [4 * 2.5, 4 * 2.5 * 1.1].map(tidy),
  // The choices in words, read and decided one by one.
  'practice 9': '×',
  'practice 10': '−30',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  moves(data.move);
  gap(data.practice[4]);
  gap(data.practice[8]);
  const last = data.practice[9];
  last.options.forEach((o, i) => assert.equal(calc(o) * 0.1 >= calc(o), i === last.a, o));
});
