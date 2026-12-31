// The lab "Significant figures": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

/** v to n significant figures, worked out from its digits. */
const sf = (v, n) => {
  const [digits, power] = v.toExponential(12).split('e');
  const step = 10 ** (n - 1);
  return Number(`${Math.floor(Number(digits) * step + 0.5 + 1e-9) / step}e${power}`);
};
/** How many significant figures a decimal number shows. */
const shown = (text) => text.replace('.', '').replace(/^0+/, '').length;
/** "Round 3748 to 1 s.f.": the number and how many figures. */
const asked = (q) => {
  const [, v, n] = /^Round ([\d. ]+) to (\d) s/.exec(q.q);
  return [Number(v.replace(/\s/g, '')), Number(n)];
};
const round = (q) => [sf(...asked(q))];

const hand = {
  'work 1': [1, 3, 5].map((n) => sf(407.0926, n)),
  'work 2': [sf(62480, 2), sf(0.0738, 2)],
  'work 3': () => {
    const all = [0.412, 583, 23].map((v) => sf(v, 1));
    assert.equal(sf((0.412 * 583) / 23, 3), 10.4);
    return [...all, (all[0] * all[1]) / all[2]];
  },
  'practice 1': round,
  'practice 2': round,
  'practice 3': round,
  'practice 5': round,
  'practice 7': (t) => shown(t) === 3,
  'practice 8': [sf(47385 + 28940, 2)],
  'practice 9': [sf(155 / 240, 1)],
  'practice 10': () => {
    const area = Number((8.4 * 0.63).toPrecision(12));
    return [area, sf(area, 2)];
  },
  // The choices in words, read and decided one by one.
  'practice 4': '0.80',
  'practice 6': '20.0',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const right = (o, v, n) => Number(o.replace(/\s/g, '')) === sf(v, n);
  for (const t of data.round) {
    assert.deepEqual(asked(t), [Number(t.n), t.s]);
    const good = t.opts.filter((o) => !o[1]);
    assert.equal(good.length, 1);
    assert.ok(right(good[0][0], Number(t.n), t.s));
    if (good[0][0].includes('.')) assert.equal(shown(good[0][0]), t.s);
    // Another one of the same value shows a wrong number of figures.
    for (const [o] of t.opts.filter((x) => x[1]))
      assert.ok(!right(o, Number(t.n), t.s) || shown(o) !== t.s, o);
  }
  for (const q of [data.practice[3], data.practice[5]])
    q.options.forEach((o, i) =>
      assert.equal(right(o, ...asked(q)) && shown(o) === asked(q)[1], i === q.a, o),
    );
  assert.equal(calc('47385 + 28940'), 76325);
});
