// The lab "Solving simple equations": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { holdsAt, proved } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'practice 2': proved,
  'work 1': [14, 9 + 14],
  'work 2': [26 - 6, (26 - 6) / 5],
  'practice 3': [21 + 8],
  'practice 4': [(14 + 10) / 4],
  'practice 5': [-3 - 9],
  'practice 6': [-4 + 11, -40 / 5],
  'practice 7': [(33 + 3) / 4],
  'practice 9': [4 + 3, 84 / (4 + 3)],
  // Choices, proved below or read one by one.
  'work 3': '3*n* − 4 = 23',
  'practice 1': 'I think of a number, multiply it by 4 and subtract 9. The answer is 15.',
  'practice 8': '2*c* + 5 = 59, so *c* = 27',
  'practice 10': '3*m* + 1 = 40',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.bars) {
    const x = (t.r - t.b) / t.m;
    assert.ok(Number.isInteger(x) && t.ok.includes(`*x* = ${x}`), t.ok);
    if (t.b) assert.equal(t.ops.filter((o) => o[1] === 'add' && o[2] === -t.b).length, 1);
    if (t.m > 1) assert.equal(t.ops.filter((o) => o[1] === 'div' && o[2] === t.m).length, 1);
  }
  // The number is 9: times 3 is 27, take away 4 is 23.
  const think = data.work[2];
  think.options.forEach((o, i) => assert.equal(holdsAt(o, { n: 9 }), i === think.a, o));
  const film = data.practice[7];
  film.options.forEach((o, i) => {
    const c = Number(o.split(' = ').at(-1));
    assert.ok(holdsAt(o.split(',')[0], { c }), o);
    assert.equal(c + 5 + c === 59, i === film.a, o);
  });
  const big = data.practice[9];
  const m = big.options.map((o) => [...Array(40).keys()].find((v) => holdsAt(o, { m: v })));
  assert.deepEqual(
    [...m].sort((a, b) => a - b),
    [8, 12, 13],
  );
  assert.equal(m[big.a], 13);
});
