// The lab "Plotting curves": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc, holdsAt } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

/** The value of the right side of "*y* = ..." at x. */
const high = (q, x) => calc(q.eq.split(' = ')[1], { x });
const point = (o) => {
  const [x, y] = o.replaceAll('−', '-').match(/-?\d+/g).map(Number);
  return { x, y };
};

const hand = {
  'work 1': (q) => [-2, 0, 3].map((x) => high(q, x)),
  'work 3': (q) => [high(q, -12), high(q, 30), Math.sqrt(38 + 11)],
  'work 2': (q) => {
    const { k, c } = q.pic[1];
    const zeros = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].filter((x) => k * x * x + c === 0);
    return [...zeros, c];
  },
  'practice 1': (q) => [high(q, -3)],
  'practice 2': '(0, −7)',
  'practice 3': '*y* = *x*^{2} + 3',
  'practice 4': 'Join them with one smooth curve',
  'practice 5': (q) => [4, -4].filter((x) => high(q, x) === 14),
  'practice 6': (q) => [high(q, -4)],
  'practice 7': (o) => holdsAt('*y* = *x*^{2} − 8', point(o)),
  'practice 8': 'The one for *x* = −2',
  'practice 9': (q) => [high(q, -3)],
  'practice 10': 'Only *s* greater than 0',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.curve) {
    for (const x of t.xs) {
      const y = t.k * x * x + t.c;
      assert.ok(holdsAt(t.eq, { x, y }), t.eq);
      assert.ok(y >= t.grid.y[0] && y <= t.grid.y[1], t.eq);
    }
  }
  const { pic, options, a } = data.practice[2];
  options.forEach((o, i) =>
    assert.equal(
      [-2, 0, 1].every((x) => holdsAt(o, { x, y: pic[1].k * x * x + pic[1].c })),
      i === a,
      o,
    ),
  );
  const table = data.practice[7];
  const [xs, ys] = table.pic[1].map((r) => r.slice(1).map((n) => Number(n.replace('−', '-'))));
  const wrong = xs.filter((x, i) => high(table, x) !== ys[i]);
  assert.deepEqual(wrong, [-2]);
});
