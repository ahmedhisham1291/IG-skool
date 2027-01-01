// The lab "Writing expressions": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { onlyOne, same } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 1': [7, 2],
  'practice 4': [3, 5],
  'practice 5': (t) => same(t, '4*n* + 7'),
  // Choices, proved below or read one by one.
  'work 2': '6*n* + 1 = 31',
  'work 3': '3*p* + *r*',
  'practice 1': '*h* + 6',
  'practice 2': 'Triple *m*, then subtract 10',
  'practice 3': '*d* − 8',
  'practice 6': 'No',
  'practice 7': '*w* + *b*',
  'practice 8': '[[*v*/2]]',
  'practice 9': '6*ab*',
  'practice 10': '7*x* − (2*x* + 4)',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.chain) {
    // Each step is done to all that came before it; "30 −" starts with the 30.
    let now = `*${t.letter}*`;
    t.way.forEach((o, i) => {
      const op = t.ops[o];
      now = op.endsWith('−') ? `${op} (${now})` : `(${now}) ${op}`;
      assert.ok(same(now, t.see[i]), `${t.q}: ${t.see[i]}`);
    });
    t.ops.forEach((o, i) => assert.ok(t.way.includes(i) || t.no[o], `${t.q}: a reason for ${o}`));
  }
  assert.ok(!same('5 − 3*n*', '3*n* − 5'));
  onlyOne(data.work[2], '*p* + *p* + *p* + *r*');
  const p = data.practice;
  onlyOne(p[0], '*h* + 6');
  onlyOne(p[2], '*d* − 8');
  onlyOne(p[6], '*b* + *w*');
  onlyOne(p[7], '*v* ÷ 2');
  onlyOne(p[8], '6 × *a* × *b*');
  onlyOne(p[9], '5*x* − 4');
});
