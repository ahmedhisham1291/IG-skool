// The lab "Rearranging formulae": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc, holdsAt } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab, slotsOf } from '../../../../tooling/labs/plain-check.mjs';

const plain = (t) => t.replaceAll('π', '*p*');
/** Letters with values, and the subject worked out from the first formula. */
const at = {
  F: 10,
  m: 2,
  a: 5,
  x: 3,
  z: 4,
  h: 6,
  k: 7,
  n: 2,
  w: 40,
  u: 9,
  t: 4,
  b: 8,
  r: 3,
  p: Math.PI,
  s: 5,
};
/** Only the right option is true for every set of numbers that fits the formula. */
const fits = (q, formula, subject) => {
  const [left, right] = plain(formula).split(' = ');
  const value = { ...at, [left[1]]: 0 };
  value[left[1]] = calc(right, value);
  q.options.forEach((o, i) => {
    const mine = o.includes(' = ') ? o.split(' = ')[1] : o;
    const v = calc(plain(mine), value);
    assert.equal(Math.abs(v - value[subject]) < 1e-9, i === q.a, `${q.q} ${o}`);
  });
};

const hand = {
  'work 1': [9, 7, 9, 7],
  'work 2': [50 - 14, (50 - 14) / 4],
  'work 3': [61 - 4 * 3, Math.sqrt(61 - 4 * 3)],
  'work 4': [4, 3, (62 + 4) / 3],
  'practice 1': '*a* = [[*F*/*m*]]',
  'practice 2': '*x* = [[*y* − *z*/2]]',
  'practice 3': '*x* = [[*y* + 3*h*/5]]',
  'practice 4': '*x* = 6(*y* − *k*)',
  'practice 5': '*x* = 3*ny* + *m*',
  'practice 6': '*x* = [[*w* − *v*/7]]',
  'practice 7': 'Add *w*',
  'practice 8': [1500 / 60],
  'practice 9': [216, 64].map((v) => Math.round(Math.cbrt(v))),
  'practice 10': '*h* = [[2*A*/*b*]]',
  'practice 11': [Math.sqrt(79 - 5 * 3)],
  'practice 12': '√([[2*A*/π]])',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const back = { '×': '÷', '÷': '×', '+': '−', '−': '+' };
  for (const t of data.undo) {
    const value = { ...at, y: 2, x: 6 };
    const [subject, rest] = t.see[0].split(' = ');
    value[subject[1]] = calc(rest, value);
    for (const l of t.see) assert.ok(holdsAt(l, value), `${t.q} ${l}`);
    assert.ok(t.see.at(-1).startsWith(`*${t.from}* = `));
    t.ops.forEach((o, i) =>
      assert.equal(t.back[i], o === 'square' ? 'root' : back[o[0]] + o.slice(1), o),
    );
    // The last step is undone first.
    t.undo.forEach((tiles, i) => {
      const right = tiles.filter((x) => x[1] === '');
      assert.equal(right.length, 1);
      assert.equal(
        right[0][0].replaceAll('*', '').replace('√', 'root'),
        t.back[t.back.length - 1 - i],
      );
    });
  }
  assert.ok(holdsAt('*m* = 7*t* + 9', { m: 16, t: (16 - 9) / 7 }));
  const formula = (q) => /subject of (.+)\.$/.exec(q.q)[1];
  [0, 1, 2, 3, 4, 5, 9].forEach((i) => {
    const q = data.practice[i];
    fits(q, formula(q), /Make \*(.)\*/.exec(q.q)[1]);
  });
  fits(data.practice[11], '*A* = [[π*r*^{2}/2]]', 'r');
  assert.equal(slotsOf(data.practice[8]).length, 2);
});
