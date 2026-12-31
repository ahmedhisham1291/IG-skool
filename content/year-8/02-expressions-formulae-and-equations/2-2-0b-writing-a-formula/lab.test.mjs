// The lab "Writing a formula": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc, onlyOne, onlyTrue } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 2': [60 * 25],
  'work 3': [2, 3],
  'practice 4': [7, 4],
  'practice 5': (q) => {
    const [n, m] = q.pic[1].map((r) => r.slice(1));
    const by = m[1] - m[0];
    n.forEach((v, i) => assert.equal(m[i], by * v + m[0] - by));
    return [by, m[0] - by];
  },
  'practice 7': [16 * 3 + 38],
  'practice 8': [(27 - 15) / 2],
  // The choices in words, read and decided one by one.
  'work 1': '*s* = 60*m*',
  'practice 1': '*C* = 12*n*',
  'practice 2': '*h* = 20 − 3*t*',
  'practice 3': '*s* = [[*P*/*n*]]',
  'practice 6': 'You pay 40 even for no book',
  'practice 9': '*f* = 3*m* + 2',
  'practice 10': '*rs* − 6',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.bill) {
    assert.ok(t.start < t.want && t.want <= t.max);
    assert.ok(t.q.includes(` ${t.fix + t.want * t.per} ${t.unit}`), t.q);
    const [, rule] = /\*[CV]\* = ([^.:]+)\./.exec(t.ok);
    assert.equal(calc(rule, { [t.letter]: t.want }), t.fix + t.want * t.per);
  }
  onlyTrue(data.work[0], { m: 2, s: 120 });
  const p = data.practice;
  onlyTrue(p[0], { n: 5, C: 60 });
  onlyTrue(p[1], { t: 1, h: 17 });
  onlyTrue(p[2], { P: 12, n: 3, s: 4 });
  onlyTrue(p[8], { m: 12, f: 38 });
  onlyOne(p[9], '*r* × *s* − 6');
});
