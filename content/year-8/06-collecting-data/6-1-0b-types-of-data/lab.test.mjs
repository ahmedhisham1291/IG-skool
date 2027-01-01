// The lab "Types of data": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 1': [87 / 10, Math.ceil(87 / 10)],
  'work 2': [18.5 / 5],
  'practice 1': 'Discrete',
  'practice 2': 'Continuous',
  'practice 3': (o) => /^(Kind|Day|Way)/.test(o),
  'practice 4': 'There is no size between 38 and 38.5',
  'practice 5': (o) => {
    const n = Number(o.replace('−', '-'));
    return n < 0 || !Number.isInteger(n);
  },
  'practice 6': 'Nobody: they measured more or less exactly',
  'practice 7': 'Yes, a mean can be a decimal',
  'practice 8': 'Continuous',
  'practice 9': 'A phone number is categorical',
  'practice 10': [Math.ceil(19 / 4)],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.between) {
    const right = t.tiles.filter(([, reason]) => reason === '').map(([name]) => name);
    assert.deepEqual(right, [t.line ? (t.more.length ? 'Continuous' : 'Discrete') : 'Categorical']);
    if (t.line) for (const x of t.more) assert.ok(x > t.line[0] && x < t.line[1], t.q);
  }
  for (const t of data.sort) for (const [, group] of t.items) assert.ok(t.groups[group], t.q);
});
