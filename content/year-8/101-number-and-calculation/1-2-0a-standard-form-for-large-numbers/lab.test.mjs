// The lab "Standard form for large numbers": every answer is worked out again here (docs/adr/0156).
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
  'work 3': (q) => {
    assert.ok(near(calc(lines(q)[0].slice(2)), 8.4e5 + 9.3e5));
    return standard(q, lines(q)[0].slice(2));
  },
  'practice 1': standard,
  'practice 2': standard,
  'practice 3': [5.08 * 1e4],
  'practice 5': standard,
  'practice 6': standard,
  'practice 8': [4.1e7 / 4.1e5],
  'practice 9': (q) => standard(q, '2.7 × 10^{6} + 4.1 × 10^{6}'),
  // All digits of the number, without its first three figures.
  'practice 10': [String(BigInt(735) * 10n ** 20n).match(/0+$/)[0].length],
  // The choices in words, read and decided one by one.
  'practice 4': '3 × 10^{5}',
  'practice 7': '1.2 × 10^{6}',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  forms(data.form);
  top(data.practice[6], Math.max);
  data.practice[3].options.forEach((o, i) => {
    const [, a] = /^([\d.]+) × 10\^\{\d+\}$/.exec(o) ?? [];
    assert.equal(Number(a) >= 1 && Number(a) < 10, i === data.practice[3].a, o);
  });
});
