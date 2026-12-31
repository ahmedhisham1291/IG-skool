// The lab "Powers of 10": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab, slotsOf } from '../../../../tooling/labs/plain-check.mjs';

const near = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
/** "Work out ... ." again from its own words. */
const again = (q) => {
  const v = calc(/^Work out (.+?)\.$/.exec(q.q)[1]);
  const mine = slotsOf(q).at(-1);
  assert.ok(near(v, mine), `${q.q} ${v}`);
  return [mine];
};
/** Only the right option has this value. */
const only = (q, v) =>
  q.options.forEach((o, i) => assert.equal(near(calc(o), v), i === q.a, `${q.q} ${o}`));

const hand = {
  'work 1': [3.2 * 10, 3.2, 3.2 / 10],
  'work 2': [45 / 10, 45, 45 * 10],
  'work 3': (q) => [100, 100, ...again(q)],
  'practice 1': again,
  'practice 2': again,
  'practice 3': again,
  'practice 4': again,
  'practice 5': '38',
  'practice 6': (o) => near(calc(o), 4.5),
  'practice 7': [Math.round(Math.log10(800 / 0.08))],
  'practice 8': [Math.round(Math.log10(32 / 3200))],
  'practice 9': '9 ÷ 10^{−3}',
  'practice 10': '−20',
  'practice 11': [Math.round(3.84 * 10 ** 5)],
  'practice 12': '5 × 10^{−5} m',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.move) {
    const power = `10^{${String(t.k).replace('-', '−')}}`;
    assert.equal(t.q, `Work out ${t.n} ${t.op} ${power}.`);
    // Every digit stays inside the table on its way.
    const way = t.op === '×' ? t.k : -t.k;
    const [whole, part = ''] = t.n.split('.');
    const first = whole === '0' ? -1 - part.search(/[1-9]/) : whole.length - 1;
    assert.ok(Math.max(first, first + way) <= t.hi, t.q);
    const last = part ? -part.length : [...whole].reverse().findIndex((c) => c !== '0');
    assert.ok(Math.min(last, last + way) >= t.lo, t.q);
  }
  only(data.practice[4], 38);
  const nine = data.practice[8].options.map((o) => calc(o));
  assert.equal(nine.indexOf(Math.max(...nine)), data.practice[8].a);
  data.practice[9].options.forEach((o, i) =>
    assert.equal(calc(o) * 0.01 > calc(o), i === data.practice[9].a, o),
  );
  data.practice[11].options.forEach((o, i) =>
    assert.equal(near(calc(o.replace(' m', '')) * 1e5, 5), i === data.practice[11].a, o),
  );
});
