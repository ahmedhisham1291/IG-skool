// The lab "Linear and non-linear sequences": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';
import { kind, numbers, ruled, run } from '../../../../tooling/labs/sequence-check.mjs';

const hand = {
  'work 1': ruled,
  'work 2': ruled,
  'work 3': [5 + (14 - 5) / 3, 14 - (14 - 5) / 3],
  'practice 1': (t) => kind(numbers(t)) === 'linear',
  'practice 2': (q) => {
    const list = [...numbers(q.parts[0].slice(0, -2)), 23 + 4 * 3];
    assert.equal(kind(list), 'quadratic');
    return [list.at(-1)];
  },
  'practice 4': [Number(((7 - 5.2) / 3).toFixed(9))],
  'practice 5': (q) => {
    assert.equal(kind([13, 10.5, ...numbers(q.parts.at(-1).slice(2))]), 'linear');
    return [8 + 2 * (8 - 5.5), 8 + (8 - 5.5)];
  },
  'practice 6': [run('subtract 2, subtract 5, subtract 8', 40, 4)[3]],
  'practice 7': ruled,
  'practice 8': [30 - (1 + 2 + 3 + 4)],
  'practice 10': [4 + (19 - 4) / 3],
  // The choices in words, read and decided one by one.
  'practice 3': '6[[1/4]]',
  'practice 9': 'No, the differences are −19, −17 and −15',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.jump) {
    const right = t.kinds.filter(([, why]) => why === '').map(([name]) => name.toLowerCase());
    assert.deepEqual(right, [
      t.deep === 2 || kind(t.list) === 'linear' ? kind(t.list) : 'non-linear',
    ]);
  }
  assert.equal(run('add 1, add 2, add 3, add 4', 20, 5)[4], 30);
  const next = data.practice[2];
  next.options.forEach((o, i) =>
    assert.equal(kind(numbers(next.eq.replace('?', o))) === 'linear', i === next.a, o),
  );
  assert.notEqual(kind([100, 81, 64, 49]), 'linear');
});
