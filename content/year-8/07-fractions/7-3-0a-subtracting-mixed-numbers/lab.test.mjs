// The lab "Subtracting mixed numbers": every answer is worked out again here, with exact fractions (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { asMixed, equal, solve, trueLines } from '../../../../tooling/labs/fraction-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 1': (q) => asMixed(q.eq),
  'work 2': (q) => asMixed(q.eq),
  'practice 1': (q) => asMixed(q.eq),
  'practice 2': (q) => asMixed(q.eq),
  'practice 3': (q) => asMixed(q.eq),
  'practice 4': [6 * 5 + 2 - 5 * 5],
  'practice 5': (q) => asMixed(q.eq),
  'practice 6': (q) => asMixed(q.eq),
  'practice 7': (q) => asMixed(q.eq),
  'practice 8': 'A little more than 5',
  'practice 9': (q) => asMixed(q.eq),
  'practice 10': asMixed('4[[1/2]] − 1[[7/10]]'),
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  // Every sum in a hint or an ending is true.
  trueLines([...data.work, ...data.practice].flatMap((q) => [q.hint, q.ok]));
  for (const t of data.open) assert.ok(t.a[2] === t.b[2] && t.a[0] > t.b[0], t.q);
  for (const t of data.order) {
    for (const line of t.lines) {
      equal(t.lines[0].eq, line.eq);
      assert.equal(line.tiles.filter((x) => !x[1]).length, 1, line.eq);
    }
    equal(t.lines[0].eq, t.end);
  }
  const [n, d] = solve(data.practice[7].eq);
  assert.ok(n / d > 5 && n / d < 5.5);
});
