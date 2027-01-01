// The lab "Multiplying and dividing integers": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

/** A product or a quotient of two integers, read from its text. */
const value = (text) => {
  const [, a, op, b] = /^(-?\d+) ([×÷]) \(?(-?\d+)\)?$/.exec(text.replaceAll('−', '-'));
  return op === '×' ? a * b : a / b;
};

const hand = {
  'work 1': [-8 * 7, -8 * -7],
  'work 2': [-54 / 9, -54 / -6],
  'work 3': [3 + -9, -4 * (3 + -9)],
  'work 4': [Math.round(6.1), Math.round(-4.8) * Math.round(6.1)],
  'practice 1': [12 * -3],
  'practice 2': [-11 * -6],
  'practice 3': [-72 / 8],
  'practice 4': [-45 / -15],
  'practice 5': [42 / -7],
  'practice 6': [-80 / 10],
  'practice 7': (o) => value(o) === -32,
  'practice 8': [Math.max((-3 + 2) * 6, (-3 + 6) * 2, (2 + 6) * -3)],
  'practice 9': [7, 4 - 7],
  'practice 10': '−8',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.down) {
    assert.ok(t.top > 0 && t.low < 0, t.q);
    assert.ok(t.ok.includes(`= ${t.low * t.by}`.replace('-', '−')), t.ok);
  }
  for (const [text, group] of data.sign[0].items)
    assert.equal(group, value(text) > 0 ? 0 : value(text) < 0 ? 1 : 2, text);
  assert.ok(-5 + -3 === -8 && 7 * -3 === -21);
});
