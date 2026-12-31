// The lab "Substituting into formulae": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc, proved } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 1': proved,
  'work 2': proved,
  'practice 3': proved,
  'practice 4': proved,
  'practice 5': proved,
  'work 3': [8 * -2],
  'practice 6': [((5 + 9) * 4) / 2],
  'practice 7': [(6 * 15) / 3],
  'practice 8': [(5 * 12 * 4) / 6, (6 * 7 * 5) / 6],
  'practice 9': [10 * 3 + (4 * 3 ** 2) / 2],
  'practice 1': proved,
  'practice 2': [2.5 * (6 * 3 + 2)],
  // The choices in words, read and decided one by one.
  'practice 10': '*x* − 5',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const values = data.practice[9].options.map((o) => calc(o, { x: -4 }));
  values.forEach((v, i) => assert.equal(v, i === data.practice[9].a ? -9 : 9));
  for (const t of data.value) {
    const at = (x) => t.a * x ** (t.p ?? 1) + t.b;
    assert.notEqual(at(t.start), t.want);
    const goal = [];
    for (let x = -10; x <= 10; x += 1) if (at(x) === t.want && (!t.neg || x < 0)) goal.push(x);
    assert.equal(goal.length, 1, t.q);
    // Every step on the way stays on the drawn line.
    const [lo, hi] = [Math.min(t.start, goal[0]), Math.max(t.start, goal[0])];
    for (let x = lo; x <= hi; x += 1)
      for (const v of [at(x), at(x) - t.b]) assert.ok(v >= t.from && v <= t.to, `${t.q} ${x}`);
  }
});
