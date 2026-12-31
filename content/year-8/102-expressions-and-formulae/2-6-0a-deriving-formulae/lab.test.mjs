// The lab "Deriving formulae": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc, filled, holdsAt, same } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab, slotsOf } from '../../../../tooling/labs/plain-check.mjs';

/** The formula in this line of the answer means the same as this. */
const says = (q, line, meaning) =>
  assert.ok(
    same(
      filled(q)
        [line].split(/ = |: /)
        .at(-1),
      meaning,
    ),
    `${q.q} ${filled(q)[line]}`,
  );

const hand = {
  'work 1': (q) => {
    says(q, 0, '*a* × *a* + *b* × *c*');
    return [2, 5 * 5, 4 * 3, 5 * 5 + 4 * 3];
  },
  'work 2': (q) => {
    says(q, 0, '*x* + (*x* + 3) + (*x* − 7)');
    return [...slotsOf(q).slice(0, 2), 15 + 18 + 8];
  },
  'work 3': [-2 * 5, 12 + -2 * 5],
  'work 4': [52 - 40, ((52 - 40) / 40) * 100],
  'practice 1': '*E* = 12*b*',
  'practice 2': [7 * 9 + 4],
  'practice 3': [0.5, 12, 0.5 * 30 + 12],
  'practice 4': [2.5 * (12 * 5 + 4)],
  'practice 5': '25 °C',
  'practice 6': [(30 - 6) / 4, 20 * ((30 - 6) / 4)],
  'practice 7': (q) => {
    says(q, 0, '(2*x*)^{3}');
    says(q, 1, '(2*x*)^{3} + *x*^{3}');
    return slotsOf(q);
  },
  'practice 8': '*F* + *V* = *E* + 2',
  'practice 9': [7 ** 2 + (4 * 5) / 2],
  'practice 10': (q) => {
    says(q, 0, '2(3*w*) + 2*w*');
    says(q, 1, '3*w* × *w*');
    return slotsOf(q);
  },
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.bill) {
    assert.ok(t.q.includes(`of ${t.fix + t.per * t.want} dollars`), t.q);
    assert.ok(t.want <= t.max && t.start < t.want);
  }
  for (const t of data.rule)
    t.moves.forEach((tiles, i) => {
      const right = tiles.filter((x) => x[1] === '');
      assert.deepEqual(
        right.map((x) => x[0]),
        [t.lines[i + 1]],
      );
    });
  // 15 minutes, 6 weeks and 3 days, two children of 10 and 14 years.
  assert.ok(holdsAt(data.rule[0].lines[2].split(': ')[1], { S: 15 * 60, M: 15 }));
  assert.ok(holdsAt(data.rule[1].lines[2], { T: 6 * 7 + 3, w: 6, d: 3 }));
  assert.ok(holdsAt(data.rule[2].lines[2], { T: 10 + 14, x: 10 }));
  const heat = [25, (75 - 32) / 1.8, 20];
  assert.equal(heat.indexOf(Math.max(...heat)), data.practice[4].a);
  assert.equal(calc('1.8 × 25 + 32'), 77);
  data.practice[0].options.forEach((o, i) =>
    assert.equal(holdsAt(o, { E: 36, b: 3 }), i === data.practice[0].a, o),
  );
  const solids = [
    { F: 6, V: 8, E: 12 },
    { F: 5, V: 6, E: 9 },
  ];
  data.practice[7].options.forEach((o, i) =>
    assert.equal(
      solids.every((s) => holdsAt(o, s)),
      i === data.practice[7].a,
      o,
    ),
  );
});
