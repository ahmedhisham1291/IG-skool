// The lab "Ordering decimals": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc, holdsAt } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

/** An amount in the smallest unit of its kind: "0.6 cm" in mm, "0.07 kg" in mg. */
const SIZE = { mm: 1, cm: 10, m: 1000, km: 1e6, mg: 1, g: 1000, kg: 1e6, t: 1e9 };
const small = (text) => {
  const [, n, unit] = /^([\d.]+) (\w+)$/.exec(text);
  return Number((Number(n) * SIZE[unit]).toPrecision(12));
};

const hand = {
  'work 4': (o) => {
    const unit = { km: 1e6, m: 1000, cm: 10, mm: 1, L: 1000, mL: 1, kg: 1000, g: 1 };
    const [a, b] = o.split(/ [=≠] /).map((x) => parseFloat(x) * unit[x.split(' ')[1]]);
    return Math.abs(a - b) < 1e-9 === o.includes('=');
  },
  'work 2': [3.4 * 100],
  'practice 2': (t) => small(t.split(' and ')[0]) === small(t.split(' and ')[1]),
  'practice 4': [1.35 * 1000, 0.8 * 1000, 0.095 * 1000],
  'practice 9': [
    Array.from({ length: 100 }, (_, i) => -300 + i).filter((h) => h >= -253 && h < -249).length,
  ],
  // The choices in words, read and decided one by one.
  'work 1': '>',
  'work 3': '−5.2',
  'practice 1': '8.03, 8.053, 8.3, 8.503',
  'practice 3': '0.6 cm',
  'practice 5': '<',
  'practice 6': '−4.06',
  'practice 7': '25 km',
  'practice 8': '−5.7',
  'practice 10': '0.35 < 0.4, because 3 tenths are less than 4 tenths',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.order) {
    assert.equal(new Set(t.list).size, t.list.length);
    assert.notDeepEqual(
      t.list,
      [...t.list].sort((a, b) => a - b),
    );
    assert.equal(
      t.list.some((n) => n < 0),
      Boolean(t.line),
    );
  }
  for (const q of [data.work[0], data.practice[4]])
    q.options.forEach((s, i) => assert.equal(holdsAt(q.eq.replace('?', s)), i === q.a, q.eq));
  const best = (q, value, pick) =>
    assert.equal(value(q.options[q.a]), pick(...q.options.map(value)));
  best(data.practice[2], small, Math.min);
  best(data.practice[5], calc, Math.max);
  best(data.practice[6], small, Math.max);
  data.practice[0].options.forEach((o, i) =>
    assert.equal(holdsAt(o.replaceAll(', ', ' < ')), i === data.practice[0].a, o),
  );
  assert.ok(Math.abs(calc(data.practice[7].options[1]) - (-6.5 + 2 * 0.4)) < 1e-9);
});
