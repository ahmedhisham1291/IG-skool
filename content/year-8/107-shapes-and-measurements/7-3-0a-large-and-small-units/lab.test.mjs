// The lab "Large and small units": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const POWER = { T: 12, G: 9, M: 6, K: 3, k: 3, h: 2, '': 0, c: -2, m: -3, µ: -6, n: -9 };
/** A number of one unit in another one, without the small mistakes of powers below 0. */
const change = (v, from, to) => {
  const p = POWER[from] - POWER[to];
  return Number((p >= 0 ? v * 10 ** p : v / 10 ** -p).toPrecision(12));
};
const RUNGS = ['T', 'G', 'M', 'k', '', 'm', 'µ', 'n'];
/** An amount such as "36.5 MB" or "0.000 03 m" in its unit without a prefix. */
const plain = (text) => {
  const [, n, unit] = /^([\d. ]*\d) ?(\D+)$/.exec(text);
  return change(Number(n.replaceAll(' ', '')), unit.length > 1 ? unit[0] : '', '');
};
const rising = (list) =>
  list
    .split(', ')
    .map(plain)
    .every((v, i, all) => !i || v > all[i - 1]);
const ladder = (t, says) => {
  const [from, want] = [t.from, t.want].map((i) => RUNGS[i]);
  assert.equal(change(t.digits * 10 ** t.power, from, want), says);
};

const hand = {
  'power 1': [POWER.G],
  'power 3': [change(1, '', 'c'), change(1, '', 'm')],
  'practice 1': [change(1, 'M', '')],
  'practice 4': (t) => ['1 m has 1000 mm', '1 mm = 10^{−3} m'].includes(t),
  'practice 6': [POWER.k + POWER.k],
  'practice 8': [change(1, 'm', 'n')],
  // The choices in words, read and decided one by one.
  'power 2': '1 mg = 0.001 g',
  'practice 2': '4 nL, 4 mL, 4 cL, 4 L, 4 TL',
  'practice 3': '7 µg',
  'practice 5': 'No, it is 1000 kW',
  'practice 7': 'kL: length',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.deepEqual(data.practice[1].options.filter(rising), [
    data.practice[1].options[data.practice[1].a],
  ]);
  assert.equal(change(1, 'M', 'k'), 1000);
  assert.equal(change(1, 'm', ''), 0.001);
  ladder(data.ladder[0], 1e-6);
  ladder(data.ladder[1], 1e6);
  ladder(data.ladder[2], 1e9);
  assert.equal(change(1, RUNGS[data.ladder[0].want], ''), 1e6);
});
