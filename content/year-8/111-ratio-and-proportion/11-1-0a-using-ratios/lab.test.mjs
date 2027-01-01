// The lab "Using ratios": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const total = (list) => list.reduce((a, b) => a + b, 0);
const share = (r, all) => r.map((n) => (n * all) / total(r));
const hcf = (a, b) => (b ? hcf(b, a % b) : a);
const simple = (...list) => list.map((n) => n / list.reduce(hcf));
const join = ([a, b], [c, d]) => simple(a * c, b * c, b * d);

const hand = {
  'work 1': share([5, 2, 4], 99),
  'work 2': join([2, 3], [4, 5]),
  'work 3': [(20 / 5) * 4, (20 / 4) * 5],
  'work 4': [Math.ceil(20 / 6), Math.ceil(13 / 6), Math.ceil(20 / 6) + Math.ceil(13 / 6)],
  'practice 1': [(45 / 3) * (6 + 3 + 1)],
  'practice 2': [Math.max(...share([3, 4, 5], 180))],
  'practice 3': [(6 * 25000) / 100000],
  'practice 4': [(24 / (7 - 4)) * (7 + 4)],
  'practice 5': 'Team A',
  'practice 6': simple(45, 2 * 60),
  'practice 7': [9, 4 + 9],
  'practice 8': simple(share([2, 3], 50)[0] + 10, share([2, 3], 50)[1]),
  'practice 9': [60 + (60 / 5) * 2],
  'practice 10': [36, (180 - 36) / 3, ((180 - 36) / 3) * 2].map((angle) => angle / 12),
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.ok(2 / 3 > 5 / 8);
  assert.ok((60 / 5) * 2 < 30);
  for (const t of data.block) {
    // The amount is all parts, the parts of one name, or the difference of the two.
    const [a, b] = t.r;
    assert.ok([a, b, a + b, Math.abs(a - b)].includes(t.count), t.q);
    assert.ok(Number.isInteger(t.value / t.count / t.by), t.q);
    assert.ok(t.q.includes(`${a} : ${b}`) && t.q.includes(String(t.value)), t.q);
    const right = t.tiles.filter((x) => !x[1]);
    assert.equal(right.length, 1, t.q);
    assert.ok(right[0][0].includes(` ${t.count} part`), t.q);
  }
});
