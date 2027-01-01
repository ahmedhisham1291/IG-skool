// The lab "Converting large and small units": every answer is worked out again here (docs/adr/0156).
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
  'one 1': [change(1, 'k', ''), change(23.5, 'k', '')],
  'one 2': [change(1, '', 'm'), change(64000, 'm', '')],
  'practice 1': [change(840, 'c', '')],
  'practice 2': [change(0.7, 'h', '')],
  'practice 3': [POWER.G],
  'practice 4': [change(778000000000, '', 'G')],
  'practice 6': () => {
    const [digits, power] = (4.2 * 9.46e15).toExponential(2).split('e+').map(Number);
    return [digits, power];
  },
  'practice 8': [(8 * 1024) / 4],
  'practice 10': [(change(450 - 60, 'k', '') * 1000) / 3000000],
  // The choices in words, read and decided one by one.
  'practice 5': '200 nm',
  'practice 7': '15 KB, 870 KB, 36.5 MB, 4.1 TB',
  'practice 9': '80 000 µs',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.deepEqual(
    data.practice[4].options.map((o) => plain(o) === plain('0.000 000 2 m')),
    data.practice[4].options.map((_, i) => i === data.practice[4].a),
  );
  assert.deepEqual(data.practice[6].options.filter(rising), [
    data.practice[6].options[data.practice[6].a],
  ]);
  const times = data.practice[8].options.map(plain);
  assert.equal(times.indexOf(Math.min(...times)), data.practice[8].a);
  ladder(data.ladder[0], 4200000);
  ladder(data.ladder[1], 0.045);
  ladder(data.ladder[2], 30);
});
