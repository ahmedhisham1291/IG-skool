// The lab "Is it a term?": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const whole = (n) => Number.isInteger(n) && n > 0;
const terms = (a, b, many = 99) => Array.from({ length: many }, (_, i) => a * (i + 1) + b);

const hand = {
  'work 1': [89 - 4, (89 - 4) / 5],
  'work 2': [60 + 2, terms(7, -2).findLast((x) => x < 60)],
  'practice 1': [(40 - 1) / 3],
  'practice 2': 'Yes, it is the 13th term',
  'practice 3': 'No, 200 does not divide by 6',
  'practice 4': (o) => whole((Number(o) + 2) / 5),
  'practice 5': '337',
  'practice 6': 'No: 99 and 106 are terms',
  'practice 7': [45 / 9],
  'practice 8': [terms(8, 3).filter((x) => x < 50).length],
  'practice 9': [terms(5, 1).find((x) => terms(4, 0).includes(x))],
  'practice 10': '45 is not a term',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.seek) assert.equal(whole((t.want - t.b) / t.a), t.yes, t.q);
  assert.ok(terms(4, 5)[12] === 57 && !terms(6, 0).includes(200) && terms(10, 7)[32] === 337);
  assert.ok(terms(7, 1).includes(99) && terms(7, 1).includes(106) && !terms(7, 1).includes(100));
  assert.ok(terms(6, 2)[6] === 44 && !terms(6, 2).includes(45));
});
