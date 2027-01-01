// The lab "Writing and using formulae": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc, onlyTrue } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 2': [7, 12 * 7],
  'practice 2': [12 * 8],
  'practice 4': [38 + 16],
  'practice 5': [90 - 47],
  'practice 6': [25 + 60],
  'practice 7': [15 * 4, 45 / 15],
  'practice 10': [2, 9],
  // The choices in words, read and decided one by one.
  'practice 3': 'The number of cars',
  'practice 8': 'The number of all the seats',
  'practice 9': '*M* = *b* + *t*, with *b* for the box and *t* for the things',
  'work 1': '*e* = 12*b*',
  'work 3': '*p* = [[*r*/6]]',
  'practice 1': '*m* = 12*y*',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.bill) {
    assert.ok(t.start < t.want && t.want <= t.max);
    assert.ok(t.q.includes(` ${t.fix + t.want * t.per} ${t.unit}`), t.q);
    const [, rule] = /\*C\* = ([^.:]+)\./.exec(t.ok);
    assert.equal(calc(rule, { [t.letter]: t.want }), t.fix + t.want * t.per);
  }
  onlyTrue(data.work[0], { b: 2, e: 24 });
  onlyTrue(data.work[2], { r: 60, p: 10 });
  onlyTrue(data.practice[0], { y: 2, m: 24 });
  assert.equal(calc('2*n* + 9', { n: 5 }), 19);
});
