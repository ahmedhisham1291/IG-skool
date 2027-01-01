// The lab "Writing expressions": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { onlyOne, same } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 5': '*t* is the variable, and 11 is the constant',
  'work 4': (o) => !o.includes('^{'),
  'work 3': [7],
  'practice 5': (t) => same(t, '7 ÷ 8 × *x*'),
  'practice 8': [2 * 8, 2 * 3, 8 * 3],
  'practice 9': [3 * 4, 1 + 1 + 3, 4 + 3 * 4],
  // The choices in words, read and decided one by one.
  'work 1': '2*b*',
  'work 2': '[[*s*/2]]',
  'practice 1': '*p* + 9',
  'practice 2': '[[*x*/5]] + 7',
  'practice 3': '6 − [[2*y*/3]]',
  'practice 4': 'Multiply *n* by 5, then subtract 3',
  'practice 6': '2*r* + 3*l*',
  'practice 7': '[[*r*/4]]',
  'practice 10': '4*n* + 1',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.chain) {
    // Each step is done to all that came before it.
    let now = `*${t.letter}*`;
    t.way.forEach((o, i) => {
      now = `(${now}) ${t.ops[o]}`;
      assert.ok(same(now, t.see[i]), `${t.q}: ${t.see[i]}`);
    });
    t.ops.forEach((o, i) => assert.ok(t.way.includes(i) || t.no[o], `${t.q}: a reason for ${o}`));
  }
  onlyOne(data.work[0], '*b* × 2');
  onlyOne(data.work[1], '*s* ÷ 2');
  const p = data.practice;
  onlyOne(p[0], '*p* + 9');
  onlyOne(p[1], '*x* ÷ 5 + 7');
  onlyOne(p[2], '6 − *y* × 2 ÷ 3');
  onlyOne(p[5], '*r* + *r* + *l* + *l* + *l*');
  onlyOne(p[6], '*r* × 250 ÷ 1000');
  // The three sides together, for any a.
  assert.ok(same('*a* + *a* + 4 + 3(*a* + 4)', '5*a* + 16'));
  onlyOne(p[9], '*n* × 4 + 1');
});
