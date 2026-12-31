// The lab "The unknown on both sides": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';
import { calc, holdsAt, proved } from '../../../../tooling/labs/algebra-check.mjs';

const slotsOf = (q) => q.parts.filter((p) => typeof p === 'number');

const hand = {
  'work 1': proved,
  'work 2': proved,
  'work 3': proved,
  'practice 1': proved,
  'practice 2': proved,
  'practice 3': proved,
  'practice 4': proved,
  'practice 5': proved,
  'practice 6': (q) => {
    const [a, b, n] = slotsOf(q);
    assert.ok(holdsAt('6(*n* − 4) = 4(*n* + 1)', { n }));
    return [6 * 4, 4 * 1, n].map((v, i) => (i < 2 ? v : [a, b, n][2]));
  },
  'practice 7': (q) => {
    const sides = q.pic[1].text.map((t) => t[1].replace(' cm', '').replace('s', '*s*'));
    const s = (100 - 10) / 5;
    const long = sides.map((t) => calc(t, { s }));
    assert.equal(
      long.reduce((t, v) => t + v, 0),
      100,
    );
    return [s, Math.max(...long)];
  },
  'practice 8': () => {
    const a = 12 + 2 * 3;
    assert.equal(a + 12, 2 * (a - 3));
    return [a];
  },
  'practice 10': () => {
    const a = 10 / 2;
    assert.equal(3 * a - 10, a);
    return [a, 4 * a];
  },
  // The choices in words, read and decided one by one.
  'practice 9': '4 × 3 is 12, not 3',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  // Each balance: the numbers in the question are the bars, and x makes both sides equal.
  const side = ([m, b]) => `${m === 1 ? '' : m}*x* + ${b}`;
  for (const t of data.scale) {
    assert.ok(t.q.startsWith(`Solve ${side(t.l)} = ${side(t.r)}.`), t.q);
    const x = (t.r[1] - t.l[1]) / (t.l[0] - t.r[0]);
    assert.ok(x > 0 && t.ok.includes(`*x* = ${x}`), t.ok);
    assert.ok(t.ops.some((o) => o[1] === 'x' && o[2] === Math.min(t.l[0], t.r[0])));
    assert.ok(t.ops.some((o) => o[1] === 'n' && o[2] === Math.min(t.l[1], t.r[1])));
    assert.ok(t.ops.some((o) => o[1] === 'div' && o[2] === Math.abs(t.l[0] - t.r[0])));
  }
  assert.ok(holdsAt('4(*x* + 3) = 2(15 − *x*)', { x: 3 }));
});
