// The lab "Powers of negative numbers": every answer is worked out again here (docs/adr/0156).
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
  'work 1': true_,
  'work 2': [(-1) ** 99, (-1) ** 100, (-1) ** 99 + (-1) ** 100],
  'work 3': [3 + 2, (-2) ** 5],
  'practice 1': sum,
  'practice 2': sum,
  'practice 3': sum,
  'practice 4': sum,
  'practice 5': (t) => calc(t) < 0,
  'practice 6': sum,
  'practice 7': [5 - 2, (-2) ** 5 / (-2) ** 2],
  'practice 8': [(-3) ** 3 + (-3) ** 2],
  'practice 10': () => {
    const x = [1, 2, 3, 4, 5, 6].filter((v) => (-3) ** v === 81);
    assert.equal(x.length, 1);
    return x;
  },
  // The choices in words, read and decided one by one.
  'practice 9': '−64',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.sign) {
    assert.ok(t.q.includes(String(t.base).replace('-', '−')) && t.base < 0 && t.to <= 6, t.q);
    assert.ok(Math.abs(t.base ** t.to) < 1000);
  }
  data.practice[8].options.forEach((o, i) =>
    assert.equal(calc(o) === (-4) ** 3, i === data.practice[8].a, o),
  );
});
