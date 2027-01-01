// The lab "Cancelling before dividing": every answer is worked out again here, with exact fractions (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  asFraction,
  asMixed,
  asNumber,
  equal,
  solve,
  trueLines,
} from '../../../../tooling/labs/fraction-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const SUM = (q) => asFraction(q.eq);

const hand = {
  'work 1': (q) => [...asFraction('1 ÷ [[4/27]]'), ...asNumber(q.eq)],
  'work 2': (q) => [...asFraction(q.eq), ...asMixed(q.eq)],
  'work 3': SUM,
  'practice 1': '[[4/7]] × [[3/2]]',
  'practice 2': (q) => asMixed(q.eq),
  'work 4': (q) => [6 / 2, ...asMixed(q.eq)],
  'practice 3': [...asNumber('9 ÷ [[3/5]]'), ...asNumber('9 ÷ [[3/5]] × 2[[1/3]]')],
  'practice 4': asNumber('12 ÷ [[3/4]]'),
  'practice 5': 'It is wrong: after turning, 8 and 4 are both on top',
  'practice 6': asMixed('3[[3/4]] ÷ 2[[1/2]]'),
  'practice 7': asFraction('[[7/12]] ÷ [[14/15]]'),
  'practice 8': asFraction('[[10/9]] × [[3/5]]'),
  'practice 9': 'The answer is greater than [[5/7]]',
  'practice 10': (q) => asMixed(q.eq),
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  // Every sum in a hint or an ending is true.
  trueLines([...data.work, ...data.practice].flatMap((q) => [q.hint, q.ok]));
  const { eq, options } = data.practice[0];
  options.forEach((o, i) =>
    assert.equal(String(solve(o)) === String(solve(eq)), i === data.practice[0].a, o),
  );
  equal('[[8/9]] ÷ [[5/4]]', '[[32/45]]');
  const [n, d] = solve('[[5/7]] ÷ [[3/8]]');
  assert.ok(n / d > 5 / 7);
  for (const t of data.cross) {
    const sign = t.turn ? '÷' : '×';
    const [n, d] = solve(`[[${t.a.join('/')}]] ${sign} [[${t.b.join('/')}]]`);
    const low = t.turn ? [t.a[1], t.b[0]] : [t.a[1], t.b[1]];
    const top = t.turn ? [t.a[0], t.b[1]] : [t.a[0], t.b[0]];
    assert.ok(n * low[0] * low[1] === d * top[0] * top[1] && top[0] * top[1] !== n, t.q);
  }
});
