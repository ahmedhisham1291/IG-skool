// The lab "Dividing by 0.1 and 0.01": every answer is worked out again here (docs/adr/0156).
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
  'work 1': [tidy(0.01 * 10), tidy(0.01 * 100), tidy(8.4 / 0.01)],
  'work 2': () => {
    const n = tidy((350 * 0.01) / 0.1);
    assert.equal(tidy((n * 0.1) / 0.01), 350);
    return [tidy(350 * 0.01), n];
  },
  'practice 1': said,
  'practice 2': said,
  'practice 3': said,
  'practice 4': said,
  'practice 7': [3.4 / 0.1, 0.75 / 0.01].map(tidy),
  'practice 8': [tidy((2 * 0.9) / 0.1)],
  'practice 9': () => {
    const n = tidy(((4500 * 0.01) / 0.1) * 0.01);
    assert.equal(tidy(((n / 0.01) * 0.1) / 0.01), 4500);
    return [n];
  },
  // The choices in words, read and decided one by one.
  'work 3': '0.01',
  'practice 5': '÷',
  'practice 6': '7.2 ÷ 0.01',
  'practice 10': '0.6',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  moves(data.move);
  for (const t of data.pieces) {
    assert.ok(t.q.includes(`${t.a} ÷ ${t.b}`), t.q);
    const n = tidy(t.a / t.b);
    assert.ok(Number.isInteger(n) && n >= 2 && n <= 12, t.q);
  }
  assert.ok(data.pieces[0].ok.includes('12') && data.pieces[1].ok.includes('7 pieces'));
  gap(data.work[2]);
  gap(data.practice[4]);
  const odd = data.practice[5];
  odd.options.forEach((o, i) => assert.equal(tidy(calc(o)) !== 7.2, i === odd.a, o));
  const last = data.practice[9];
  last.options.forEach((o, i) => assert.equal(calc(o) / 0.01 <= 100, i === last.a, o));
});
