// The lab "Adding and subtracting fractions mentally": every answer is worked out again here, with exact fractions (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  asFraction,
  asMixed,
  equal,
  hcf,
  solve,
  trueLines,
} from '../../../../tooling/labs/fraction-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 3': [5, 6, 1, 4],
  'work 1': (q) => [2 * 5, 3 * 7, ...asFraction(q.eq)],
  'work 2': (q) => [(6 * 9) / hcf(6, 9), ...asFraction(q.eq)],
  'practice 1': (q) => asFraction(q.eq),
  'practice 2': (q) => asFraction(q.eq),
  'practice 3': (q) => asFraction(q.eq),
  'practice 4': (q) => asFraction(q.eq),
  'practice 5': (q) => asMixed(q.eq),
  'practice 6': '[[4/9]] alone is greater than [[7/17]]',
  'practice 7': (q) => asFraction(q.eq),
  'practice 8': (q) => asFraction(q.eq),
  'practice 9': (q) => asFraction(q.eq),
  'practice 10': (o) => {
    const [n, d] = solve(o);
    return n > d;
  },
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  // Every sum in a hint or an ending is true.
  trueLines([...data.work, ...data.practice].flatMap((q) => [q.hint, q.ok]));
  // A common cut is there, and it is not the first one.
  for (const t of data.cut) {
    const common = (t.a[1] * t.b[1]) / hcf(t.a[1], t.b[1]);
    assert.ok(common > 2 && common <= 24, t.q);
  }
  for (const t of data.order) {
    for (const line of t.lines) {
      equal(t.lines[0].eq, line.eq);
      assert.equal(line.tiles.filter((x) => !x[1]).length, 1, line.eq);
    }
    equal(t.lines[0].eq, t.end);
  }
  assert.ok(4 / 9 > 7 / 17);
});
