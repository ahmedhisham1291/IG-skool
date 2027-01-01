// The lab "Adding and subtracting integers": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

/** A sum of two integers, read from its text. */
const value = (text) => {
  const [, a, op, b] = /^(-?\d+) ([+-]) \(?(-?\d+)\)?$/.exec(text.replaceAll('−', '-'));
  return op === '+' ? Number(a) + Number(b) : Number(a) - Number(b);
};

const hand = {
  'work 1': [-13 + 9],
  'work 2': [6, 7 - -6],
  'work 3': [60, -40 + 60],
  'work 4': (o) => {
    const row = [-2, 6, Number(o.replace('−', '-'))].sort((a, b) => a - b);
    return row[1] - row[0] === row[2] - row[1];
  },
  'practice 1': [5 - 12],
  'practice 2': [-15 + 6],
  'practice 3': [-8 - 5],
  'practice 4': [-3 - 6],
  'practice 5': [-9 - -9],
  'practice 6': (o) => value(o) === 2 - 11,
  'practice 7': [-12 + 5],
  'practice 8': [3 - 10],
  'practice 9': [-38 + 45 + 38],
  'practice 10': '−4',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.walk) {
    const end = value(`${t.from} ${t.op} (${t.n})`);
    assert.ok(t.from >= t.lo && t.from <= t.hi && end > t.lo && end < t.hi, t.q);
    assert.ok(t.ok.includes(`= ${end}`.replace('-', '−')), t.ok);
  }
  for (const [text, group] of data.way[0].items) {
    const first = Number.parseInt(text.replace('−', '-'), 10);
    assert.equal(value(text) > first ? 1 : 0, group, text);
  }
  assert.equal(-6 - -2, -4);
});
