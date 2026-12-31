// The lab "Expanding two brackets": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { filled, onlyOne, proved, same } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab, slotsOf } from '../../../../tooling/labs/plain-check.mjs';

const asked = (q) => /^Expand and simplify (.+?)\.(?: |$)/.exec(q.q)[1];
const chosen = (q) => onlyOne(q, asked(q));

const hand = {
  'work 1': proved,
  'work 2': proved,
  'work 3': proved,
  'work 4': proved,
  'practice 1': proved,
  'practice 2': '*z*^{2} − 7*z* − 18',
  'practice 3': '*p*^{2} − 14*p* + 40',
  'practice 4': (q) => {
    const [x, n] = slotsOf(q);
    assert.ok(same(asked(q), `*x*^{2} + (${x})*x* + (${n})`.replace('-', '−')));
    return [x, n];
  },
  'practice 5': proved,
  'practice 6': '*k*^{2} − 144',
  'practice 7': '−9*x* + 6*x* is −3*x*',
  'practice 8': '(*x* − 7)(*x* + 5)',
  'practice 9': proved,
  'practice 10': (q) => {
    const [a] = slotsOf(q);
    assert.ok(same(`(*x* + ${a})^{2}`, '*x*^{2} + 18*x* + 81'));
    return [a];
  },
  'practice 11': proved,
  'practice 12': [30 * 30, 1, 31 * 29],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const part = (x, n) => `(*${x}* ${n < 0 ? '−' : '+'} ${Math.abs(n)})`;
  for (const t of [...data.grid, ...data.special]) {
    const both = part(t.letter, t.a) + part(t.letter, t.b);
    assert.ok(t.q.includes(both), `${t.q} ${both}`);
  }
  chosen(data.practice[1]);
  chosen(data.practice[2]);
  chosen(data.practice[5]);
  onlyOne(data.practice[7], '*x*^{2} − 2*x* − 35');
  // Work 1 and 4: the two middle terms may come in the other order.
  for (const q of [data.work[0], data.work[3]]) {
    let i = 0;
    const parts = q.parts.map((p) => (typeof p === 'number' ? q.also[0][i++] : p));
    for (const l of filled({ ...q, parts })) assert.ok(same(asked(q), l.replace(/^= /, '')), l);
  }
  // Practice 7: the first line is right, the second is not.
  const [start, first, second] = /writes (.+)\. What/.exec(data.practice[6].q)[1].split(' = ');
  assert.ok(same(start, first) && !same(first, second));
});
