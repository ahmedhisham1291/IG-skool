// The lab "Bigger or smaller after dividing": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc, holdsAt, proved } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 1': proved,
  'work 2': proved,
  'practice 1': (t) => calc(t) > 45,
  'practice 3': [18 / 36],
  'practice 5': [300 / 25],
  'practice 9': () => {
    assert.ok(Math.abs(6.5 / 5 - 8.45 / 6.5) < 1e-9);
    return [65 / 50];
  },
  // The choices in words, read and decided one by one.
  'work 3': '20 ÷ 0.8',
  'practice 4': '30 ÷ 0.2',
  'practice 6': '−12, less than −6',
  'practice 7': '10 ÷ 0.4 = 25',
  'practice 8': '× 4',
  'practice 10': 'When *d* is between 0 and 1',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.size) {
    assert.deepEqual(
      t.list,
      [...t.list].sort((a, b) => a - b),
    );
    assert.notEqual(t.n / t.list[t.start], t.want);
    assert.equal(t.list.filter((d) => t.n / d === t.want).length, 1);
  }
  data.work[2].options.forEach((o, i) => assert.equal(calc(o) > 20, i === data.work[2].a, o));
  const values = data.practice[3].options.map(calc);
  assert.equal(values.indexOf(Math.max(...values)), data.practice[3].a);
  for (const o of data.practice[6].options) assert.ok(holdsAt(o), o);
  data.practice[6].options.forEach((o, i) =>
    assert.equal(calc(o.split(' = ')[1]) > 10, i === data.practice[6].a),
  );
  data.practice[7].options.forEach((o, i) =>
    assert.equal(Math.abs(calc(`1 ${o}`) - 1 / 0.25) < 1e-9, i === data.practice[7].a, o),
  );
  assert.equal(calc('−6 ÷ 0.5'), -12);
});
