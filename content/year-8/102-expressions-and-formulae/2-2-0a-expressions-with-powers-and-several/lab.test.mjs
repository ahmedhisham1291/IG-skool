// The lab "Expressions with powers and several letters": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc, filled, onlyOne, same } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab, slotsOf } from '../../../../tooling/labs/plain-check.mjs';

/** Each line of the answer, without its name, means the same as these expressions. */
const means =
  (...list) =>
  (q) => {
    filled(q).forEach((l, i) => {
      const mine = l.replace(/^(?:.*: (?:perimeter )?|= )/, '').replace(/ cm$/, '');
      assert.ok(same(mine, list[i]), `${q.q} ${mine}`);
    });
    return slotsOf(q);
  };
/** Linear: the same step in a letter always changes the value by the same amount. */
const linear = (o) => {
  const at = (x, a, b) => calc(o, { x, y: x, a, b });
  return Math.abs(at(3, 2, 5) - 2 * at(2, 2, 5) + at(1, 2, 5)) < 1e-9;
};

const hand = {
  'work 1': means('2(5*x*) + 2(*x* + 3)', '5*x*(*x* + 3)'),
  'work 2': means('4√36', '4√*x*'),
  'work 3': means('2(*x* + 2)', '4(3*x*)', '2(*x* + 2) + 4(3*x*)'),
  'practice 1': '[[60/*n*]] − 1',
  'practice 2': '5(*n* + 3)',
  'practice 3': '(2*n*)^{3} − 9',
  'practice 4': linear,
  'practice 5': means('4*x*^{2} + 3*x* − *x*^{2} + 2*x*'),
  'practice 6': means('2(3*y* + 4*y*)', '3*y* × 4*y*'),
  'practice 7': '*b*^{2} + 6*b*',
  'practice 8': (q) => {
    const all = '*w*^{2} + 2*w* + *v* + 5*v*';
    assert.ok(same(filled(q)[0], all));
    return [...slotsOf(q).slice(0, 2), calc(all, { w: 4, v: 3 })];
  },
  'practice 9': means(
    '2(7 − *x*^{2}) + 2(4*x*^{2} + 1)',
    '2(7 − 2^{2}) + 2 × 17',
    '2(7 − (−2)^{2}) + 2 × 17',
  ),
  'practice 10': means('12∛125', '12∛*v*'),
  'practice 11': '20 + 15*h*',
  'practice 12': '*a* = −3',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const [half, square, root, cube] = data.chain.map((t) => t.see[1]);
  assert.ok(same(half, '*n* × *n* ÷ 2'));
  assert.ok(same(square, '4*n* × 4*n*'));
  assert.ok(same(root, '5 + √*n*'));
  assert.ok(same(cube, '(*n* + 2)(*n* + 2)(*n* + 2)'));
  data.chain.forEach((t) => {
    assert.equal(t.way.length, t.see.length);
    assert.deepEqual(
      t.ops.filter((_, i) => !t.way.includes(i)),
      Object.keys(t.no),
    );
  });
  const like = data.like.map((t) =>
    t.terms.map(([k, n]) => `(${n})${k}`.replace('-', '−')).join(' + '),
  );
  assert.ok(same(like[0], '2(*x*^{2} + 3*x* + 4)'));
  assert.ok(same(like[1], '2*a*^{2} − 3*b* + 5*b* + *a*^{2} + *a*'));
  onlyOne(data.practice[0], '60 ÷ *n* − 1');
  onlyOne(data.practice[1], '(*n* + 3) × 5');
  onlyOne(data.practice[2], '2*n* × 2*n* × 2*n* − 9');
  onlyOne(data.practice[6], '2*b*(*b* + 6) ÷ 2');
  onlyOne(data.practice[10], '15*h* + 20');
  data.practice[11].options.forEach((o, i) => {
    const long = calc('*a*^{2} + 6*a*', { a: calc(o.split(' = ')[1]) });
    assert.equal(long <= 0, i === data.practice[11].a, o);
  });
});
