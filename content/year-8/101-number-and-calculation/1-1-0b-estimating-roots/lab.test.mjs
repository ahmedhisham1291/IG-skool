// The lab "Estimating roots": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab, slotsOf } from '../../../../tooling/labs/plain-check.mjs';

const root = (v, k) => (k === 3 ? Math.cbrt(v) : Math.sqrt(v));
const between = (v, k) => [Math.floor(root(v, k)), Math.ceil(root(v, k))];
const tidy = (v) => Number(v.toPrecision(12));

const hand = {
  'work 1': [6 ** 2, 7 ** 2],
  'work 2': [1.1 ** 2, 1.2 ** 2].map(tidy),
  'work 3': [between(200, 3)[0]],
  'practice 1': between(30, 2),
  'practice 2': between(20, 3),
  'practice 3': [Math.round(root(130, 2))],
  'practice 4': [Math.round(root(400, 3))],
  'practice 7': [
    Array.from({ length: 60 }, (_, i) => i).filter((n) => root(n, 2) > 5 && root(n, 2) < 6).length,
  ],
  'practice 9': [Math.round(root(200, 2))],
  // The choices in words, read and decided one by one.
  'practice 5': '√20',
  'practice 6': '√2',
  'practice 8': '√50',
  'practice 10': '√40 is between 6 and 7',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of [...data.square, ...data.cube]) {
    const [lo, hi] = between(t.of, t.root);
    assert.ok(t.q.endsWith(`${t.root === 3 ? '∛' : '√'}${t.of}?`), t.q);
    assert.ok(
      t.ok.includes(`between ${lo} and ${hi}, and nearer to ${Math.round(root(t.of, t.root))}`),
      t.ok,
    );
    assert.notEqual(t.start, lo);
    assert.ok(t.start >= 0 && t.start <= 15);
  }
  // The only irrational one that lies between the two numbers.
  const inside = (q, lo, hi) =>
    q.options.forEach((o, i) => {
      const v = calc(o);
      assert.equal(v > lo && v < hi && Number(v.toFixed(2)) !== v, i === q.a, o);
    });
  inside(data.practice[4], 4, 5);
  inside(data.practice[5], 1.4, 1.5);
  const v = data.practice[7].options.map((o) => calc(o));
  assert.equal(v.indexOf(Math.max(...v)), data.practice[7].a);
  assert.deepEqual(between(45, 2), [6, 7]);
  assert.ok(root(1.3, 2) > 1.1 && root(1.3, 2) < 1.2);
  assert.deepEqual([...between(40, 2), ...between(40, 3)], [6, 7, 3, 4]);
  assert.ok(slotsOf(data.practice[0]).length === 2);
});
