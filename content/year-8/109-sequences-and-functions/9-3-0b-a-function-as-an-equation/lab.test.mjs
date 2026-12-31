// The lab "A function as an equation": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';
import { kind, machine } from '../../../../tooling/labs/sequence-check.mjs';

const TABLE = [
  [3, 6, 9],
  [1, 4, 9],
];
/** Does "x = ..." give each x of the table from its y? */
const fitsTable = (text, [xs, ys]) =>
  ys.every((y, i) => Math.abs(calc(text.split(' = ')[1], { y }) - xs[i]) < 1e-9);

const hand = {
  'practice 3': [6 ** 2 / 3, (6 / 3) ** 2],
  'practice 4': (t) => calc(t, { x: 3 }) === 36,
  'practice 7': (t) => fitsTable(t, TABLE),
  'practice 8': (t) => kind([1, 2, 3, 4].map((x) => calc(t.split(' = ')[1], { x }))) === 'linear',
  'practice 9': [(7 - 2) ** 2, 7 - 2, 7],
  'practice 10': (q) => {
    const [xs, ys] = q.pic[1].map((r) => r.slice(1));
    xs.forEach((x, i) => assert.equal(3 * x ** 3, ys[i]));
    return [3, 3 * (-2) ** 3];
  },
  // The choices in words, read and decided one by one.
  'work 1': '*y* = (4*x*)²',
  'work 2': '*y* = *x*² − 2',
  'work 3': '*x* = √(*y* − 5)',
  'practice 1': '*y* = *x*³ − 4',
  'practice 2': '÷ 3, then square',
  'practice 5': '*x* = ∛(*y* + 10)',
  'practice 6': '*x* = [[√*y*/3]]',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.deepEqual(
    data.practice[6].pic[1].map((r) => r.slice(1)),
    TABLE,
  );
  // The machine of the first step makes the equation, box by box.
  for (const t of data.build)
    t.see.forEach((s, i) => {
      const ops = t.way.slice(0, i + 1).map((k) => t.ops[k]);
      assert.ok(Math.abs(calc(s, { x: 1.7 }) - machine(ops, 1.7)) < 1e-9, s);
      if (i === t.way.length - 1) assert.ok(t.q.endsWith(`= ${s}.`), t.q);
    });
  const only = (q, xs, f) =>
    q.options.forEach((o, i) =>
      assert.equal(
        xs.every((x) => Math.abs(calc(o.split(' = ')[1], { x }) - f(x)) < 1e-9),
        i === q.a,
        o,
      ),
    );
  only(data.work[0], [1, 2, 3], (x) => machine(data.work[0].pic[1].ops, x));
  only(data.practice[0], [1, 2, 3], (x) => machine(data.practice[0].pic[1].ops, x));
  const [xs, ys] = data.work[1].pic[1].map((r) => r.slice(1));
  only(data.work[1], xs, (x) => ys[xs.indexOf(x)]);
  // Backwards: put the output in, the input comes out.
  const back = (q, f) =>
    q.options.forEach((o, i) =>
      assert.equal(
        [2, 3, 5].every((x) => Math.abs(calc(o.split(' = ')[1], { y: f(x) }) - x) < 1e-9),
        i === q.a,
        o,
      ),
    );
  back(data.work[2], (x) => x ** 2 + 5);
  back(data.practice[4], (x) => x ** 3 - 10);
  back(data.practice[5], (x) => (3 * x) ** 2);
});
