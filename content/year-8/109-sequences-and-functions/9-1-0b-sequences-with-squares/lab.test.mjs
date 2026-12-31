// The lab "Sequences with squares": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';
import { numbers, ruled, run } from '../../../../tooling/labs/sequence-check.mjs';

const hand = {
  'work 1': ruled,
  'work 2': ruled,
  'practice 1': ruled,
  'practice 2': ruled,
  'practice 4': ruled,
  'practice 5': ruled,
  'practice 6': () => {
    assert.equal(run('multiply by 2, then subtract 4', 14, 3)[2], 44);
    return [14];
  },
  'practice 7': () => {
    assert.equal(run('multiply by [[1/2]], then add 10', 16, 3)[2], 19);
    return [16];
  },
  'practice 9': () => {
    assert.deepEqual(run('add 1, then cube', -2, 4), [-2, -1, 0, 1]);
    return [1, -1, -2];
  },
  // The choices in words, read and decided one by one.
  'work 3': 'Square, then add 2',
  'practice 3': 'Square, then subtract 1',
  'practice 8': 'One',
  'practice 10': '30',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.rule) {
    const [, rule] = /The rule is: (.+?)\. /.exec(t.q);
    const steps = t.back ? [...t.ops].reverse() : t.ops;
    const NAME = { add: (n) => (n < 0 ? `subtract ${-n}` : `add ${n}`), pow: () => 'square' };
    if (t.back) {
      assert.deepEqual(t.ops, [
        ['− 4', 'add', -4],
        ['÷ 2', 'div', 2],
      ]);
      assert.equal(run(rule, 4, 3)[2], t.first);
    } else assert.equal(rule, steps.map(([, k, n]) => NAME[k](n)).join(', then '));
  }
  // Only the right rule makes the whole sequence.
  for (const q of [data.work[2], data.practice[2]]) {
    const list = numbers(/starts with (.+?)\. /.exec(q.q)[1]);
    q.options.forEach((o, i) =>
      assert.equal(run(o.toLowerCase(), list[0], 3).join() === list.join(), i === q.a, o),
    );
  }
  assert.equal(run('square, then subtract 6', -3, 9).filter((v) => v < 0).length, 1);
  data.practice[9].options.forEach((o, i) =>
    assert.equal((-3) ** 3 + Number(o) > 0, i === data.practice[9].a, o),
  );
});
