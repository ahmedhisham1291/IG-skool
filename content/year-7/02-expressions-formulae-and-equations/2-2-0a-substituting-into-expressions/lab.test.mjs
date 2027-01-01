// The lab "Substituting into expressions": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc, proved } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'practice 1': proved,
  'practice 2': proved,
  'practice 3': proved,
  'practice 4': proved,
  'practice 5': proved,
  'practice 6': proved,
  'practice 7': proved,
  'practice 8': proved,
  'work 1': [4, 6 * 4],
  'work 2': [3 * 7, 5 * 2, 3 * 7 + 5 * 2],
  'work 3': [8, 56 / 8],
  'practice 9': (t) => calc(t, { n: 4 }) === 12,
  'practice 10': [15 / (6 - 1)],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.value) {
    const x = (t.want - t.b) / t.a;
    assert.ok(Number.isInteger(x) && x !== t.start && t.ok.includes(`${t.a} × ${x}`), t.q);
    for (let v = Math.min(x, t.start); v <= Math.max(x, t.start); v += 1)
      for (const y of [t.a * v, t.a * v + t.b]) assert.ok(y >= t.from && y <= t.to, `${t.q} ${v}`);
  }
});
