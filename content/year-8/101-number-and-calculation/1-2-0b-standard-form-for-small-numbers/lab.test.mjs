// The lab "Standard form for small numbers": every answer is worked out again here (docs/adr/0156).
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
/** "34 million", "4 650 000", "640 × 10^{4}" as a number. */
const read = (t) => {
  const [, v, word] = /^(.+?)(?: (million|billion))?$/.exec(t);
  return calc(v.replace(/(\d) (?=\d{3})/g, '$1')) * ({ million: 1e6, billion: 1e9 }[word] ?? 1);
};
/** "Write … in standard form.": the same number, and one figure before the point. */
const standard = (q, given = /^Write (.+) in standard form\.$/.exec(q.q)[1]) => {
  const last = lines(q).at(-1).replace(/^= /, '');
  assert.ok(near(read(given), calc(last)), `${q.q} ${last}`);
  const front = Number(last.split(' × ')[0]);
  assert.ok(front >= 1 && front < 10, last);
  return slotsOf(q);
};
/** Every line "a = b" of the answer is true. */
const true_ = (q) => {
  for (const l of lines(q)) {
    const [a, b] = l.split(' = ');
    assert.ok(near(read(a), read(b)), l);
  }
  return slotsOf(q);
};
/** The option with the greatest (or smallest) value. */
const top = (q, pick) => {
  const v = q.options.map((o) => calc(o));
  assert.equal(v.indexOf(pick(...v)), q.a, q.q);
};
/** The number of each task is in its question. */
const forms = (list) =>
  list.forEach((t) => assert.ok(t.q.replace(/\s/g, '').includes(t.n), `${t.q} ${t.n}`));

const hand = {
  'work 1': true_,
  'work 2': true_,
  'work 3': true_,
  'practice 1': standard,
  'practice 2': standard,
  'practice 3': [0.00039],
  'practice 4': [(4.2e-12).toFixed(13).split('.')[1].indexOf('4')],
  'practice 6': standard,
  'practice 7': standard,
  'practice 8': (q) => {
    assert.ok(near(6.4e-6 + 5.1e-6, 11.5e-6));
    return standard(q, '11.5 × 10^{−6}');
  },
  'practice 9': (q) => standard(q, '3.4 × 10^{−5} × 1000'),
  'practice 10': [Number((2e-5 * 1e6).toPrecision(12))],
  // The choices in words, read and decided one by one.
  'practice 5': '9.5 × 10^{−8}',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  forms(data.form);
  top(data.practice[4], Math.min);
  assert.ok(near(calc('3.9 × 10^{−4}'), 0.00039));
  assert.ok(calc('1.3 × 10^{−4}') > calc('9.8 × 10^{−5}'));
});
