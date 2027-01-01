// The lab "Cancelling before multiplying": every answer is worked out again here, with exact fractions (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  asFraction,
  asMixed,
  asNumber,
  equal,
  hcf,
  solve,
  trueLines,
} from '../../../../tooling/labs/fraction-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const SUM = (q) => asFraction(q.eq);

const hand = {
  'work 1': (q) => [hcf(9, 15), hcf(4, 16), ...asFraction(q.eq)],
  'work 2': (q) => [...asFraction(q.eq), ...asMixed(q.eq)],
  'work 3': SUM,
  'practice 1': SUM,
  'practice 2': SUM,
  'practice 3': '14 and 21',
  'practice 4': '6 and 8 are both on top',
  'work 4': (q) => [3.5 * 2, ...asMixed(q.eq)],
  'practice 5': (o) => solve(o)[0] > 6 * solve(o)[1],
  'practice 6': asMixed('150 × [[25/60]]'),
  'practice 7': asMixed('[[22/7]] × 2[[4/5]]'),
  'practice 8': asFraction('(1 − [[5/9]]) × [[3/8]]'),
  'practice 9': asNumber('[[1/4]] × 10 ÷ [[5/12]]'),
  'practice 10': (q) => asNumber(q.eq),
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  // Every sum in a hint or an ending is true.
  trueLines([...data.work, ...data.practice].flatMap((q) => [q.hint, q.ok]));
  assert.deepEqual([hcf(14, 21), hcf(8, 21), hcf(6, 8), hcf(48, 35)], [7, 1, 2, 1]);
  equal('[[6/7]] × [[8/5]]', '[[48/35]]');
  for (const t of data.cross) {
    const sign = t.turn ? '÷' : '×';
    const [n, d] = solve(`[[${t.a.join('/')}]] ${sign} [[${t.b.join('/')}]]`);
    const low = t.turn ? [t.a[1], t.b[0]] : [t.a[1], t.b[1]];
    const top = t.turn ? [t.a[0], t.b[1]] : [t.a[0], t.b[0]];
    assert.ok(n * low[0] * low[1] === d * top[0] * top[1] && top[0] * top[1] !== n, t.q);
  }
});
