// The lab "Square numbers and square roots": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, factors } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 1': [13 ** 2, Math.sqrt(169)],
  'work 2': [Math.sqrt(81) + Math.sqrt(144), Math.sqrt(81 + 144)],
  'work 3': [22 ** 2 - 21 ** 2, 22 ** 2],
  'practice 1': [9 ** 2],
  'practice 2': [Math.round(Math.sqrt(60))],
  'practice 3': (q) => [q.pic[1], 7 ** 2 - q.pic[1] ** 2],
  'practice 4': [12 ** 2],
  'practice 5': '100 and 121',
  'practice 6': [Math.sqrt(49) + 5 ** 2],
  'practice 7': [5, 10, 15, 20].map((x) => x ** 2).filter((n) => n > 200 && n < 300),
  'practice 8': [2 ** 2, 5 ** 2],
  'practice 9': (o) => factors(Number(o)).length % 2 === 1,
  'practice 10': 'It is 4 times as large',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.side)
    assert.ok(t.q.includes(String(t.want ** 2)) && t.want !== t.from && t.want <= 15, t.q);
  for (const [text, group] of data.kind[0].items)
    assert.equal(Number.isInteger(Math.sqrt(Number(text))) ? 0 : 1, group, text);
  assert.ok(10 ** 2 < 110 && 110 < 11 ** 2 && 6 ** 2 === 4 * 3 ** 2);
});
