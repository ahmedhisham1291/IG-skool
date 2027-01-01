// The lab "Functions with indices": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';
import { machine, outputs } from '../../../../tooling/labs/sequence-check.mjs';

/** The only negative whole input of the machine in the picture with this output. */
const back = (q, y) => {
  const all = [...Array(50).keys()].map((i) => -i - 1);
  return all.filter((x) => machine(q.pic[1].ops, x) === y);
};

const hand = {
  'work 4': [(-3) ** 2 - 4, 0 - 4, 3 ** 2 - 4],
  'work 1': outputs,
  'work 2': outputs,
  'work 3': outputs,
  'practice 2': outputs,
  'practice 3': outputs,
  'practice 4': outputs,
  'practice 1': [(-9) ** 2],
  'practice 5': (q) => back(q, 32),
  'practice 6': (q) => back(q, 25),
  'practice 9': () => {
    assert.equal((-3) ** 3 * 5, -135);
    return [40 / 2 ** 3, -3];
  },
  'practice 10': (t) => [-0.1, -0.5, -1, -2, -3, -10].every((x) => calc(t, { x }) > 0),
  // The choices in words, read and decided one by one.
  'practice 7': 'No, they give 25 and 1',
  'practice 8': '[[1/4]]',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.map) {
    const ops = t.ops.map(([words]) => words);
    const all = [...Array(t.to - t.from + 1).keys()].map((i) => i + t.from);
    const right = all.filter((x) => machine(ops, x) === t.want);
    assert.equal(right.length, ops.includes('cube') ? 1 : 2, t.q);
    // The same inputs when the numbers of the steps are used, not their words.
    const DO = { add: (v, n) => v + n, pow: (v, n) => v ** n };
    assert.deepEqual(
      all.filter((x) => t.ops.reduce((v, [, k, n]) => DO[k](v, n), x) === t.want),
      right,
    );
  }
  assert.deepEqual([(3 + 2) ** 2, (-3 + 2) ** 2], [25, 1]);
  assert.equal(calc('(2*x*)²', { x: 1 / 4 }), calc(data.practice[7].options[0]));
});
