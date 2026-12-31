// The lab "Negative indices": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab, slotsOf } from '../../../../tooling/labs/plain-check.mjs';

const near = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(Math.abs(a), Math.abs(b), 1e-30);
/** The lines of an answer with its boxes filled in. */
const lines = (q) =>
  q.parts
    .map((p) => (typeof p === 'object' ? `^{${p.v}}` : p))
    .join('')
    .split('\n');
/** "Write … as one power." and the like: both sides have the same value. */
const same = (q, given = /^Write (.+?) (?:as|in) /.exec(q.q)[1]) => {
  for (const l of lines(q)
    .at(-1)
    .split(/ = | and /))
    assert.ok(near(calc(given), calc(l)), `${q.q} ${l}`);
  return slotsOf(q);
};
/** Every line "a = b" of the answer is true. */
const true_ = (q) => {
  for (const l of lines(q)) {
    const [a, b] = l.split(' = ');
    assert.ok(near(calc(a), calc(b)), l);
  }
  return slotsOf(q);
};
const sum = (q) => [calc(/^Work out (.+)\.$/.exec(q.q)[1])];

const hand = {
  'work 1': [4 ** 2, 1 / 4 ** -2],
  'work 2': true_,
  'work 3': [4 ** 2, 4 ** 0, 4 ** -1],
  'work 4': (q) => {
    const [n] = slotsOf(q);
    assert.equal(n, 3 - -2);
    return same(q);
  },
  'practice 1': [Math.round(1 / 3 ** -3)],
  'practice 3': same,
  'practice 4': same,
  'practice 5': same,
  'practice 6': (q) => sum(q).map((v) => Number(v.toFixed(9))),
  'practice 7': [0.01],
  'practice 9': [2 ** 0 + 2 ** -1 + 2 ** -2],
  'practice 10': () => {
    const all = Array.from({ length: 40 }, (_, i) => i + 1);
    const x = all.filter((v) => near(v ** 2 + v ** -2, 100.01));
    assert.equal(x.length, 1);
    return x;
  },
  'practice 11': same,
  'practice 12': same,
  'practice 13': same,
  'practice 14': [6 - 8],
  'practice 15': same,
  // The choices in words, read and decided one by one.
  'practice 2': '2^{−4}',
  'practice 8': '[[1/25]]',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const small = data.practice[1].options.map((o) => calc(o));
  assert.equal(small.indexOf(Math.min(...small)), data.practice[1].a);
  data.practice[7].options.forEach((o, i) =>
    assert.equal(near(calc(o), 5 ** -2), i === data.practice[7].a, o),
  );
  assert.ok(
    near(calc('10^{6} ÷ 10^{−2}'), 1e8) &&
      data.practice[13].q.includes('10^{6} ÷ 10^{*y*} = 10^{8}'),
  );
  assert.ok(near(10 ** -2, 0.01));
  for (const t of data.down) assert.ok(t.q.includes(String(t.base)) && t.from > 0 && t.to < 0);
  // The factors on top and below have the value of the sum in the question.
  for (const t of data.cancel) {
    const given = /^Write (.+?) as one power/.exec(t.q)[1];
    assert.ok(near(calc(given), t.base ** (t.up - t.down)), t.q);
  }
});
