// The lab "Writing a function": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';
import { at, rule, rules, through } from '../../../../tooling/labs/graph-check.mjs';

const hand = {
  'work 1': [15, 40],
  'work 2': [90, 5],
  'work 3': [3, 4],
  'practice 1': [7, 5],
  'practice 2': [4 * 85 + 40, 85, 40],
  'practice 3': [24, 3],
  'practice 5': [1 + 1 + 1 + 1, 5 + 5],
  'practice 6': [6, 3 * 4],
  'practice 7': (t) => at(rule(t), 3) === 12,
  'practice 9': () => {
    const { m, c } = through([1, 50], [3, 110]);
    return [m, c];
  },
  // The choices in words, read and decided one by one.
  'practice 4': '*a* = [[*f*/2]] − 3',
  'practice 8': 'The cost that is always there',
  'practice 10': '*c* = 4*n* + 15',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  data.bill.forEach((t, i) => {
    const goal = [42, 25, 26][i];
    assert.equal(t.fix + t.want * t.per, goal, t.q);
    assert.ok(t.q.includes(`${goal} `) && t.want <= t.max && t.start < t.want);
    assert.deepEqual(rules(t.ok)[0], { m: t.per, c: t.fix });
  });
});
