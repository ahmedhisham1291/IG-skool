// The lab "Recurring decimals": every answer is worked out again here, with exact fractions (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { ends, equal, hcf, trueLines } from '../../../../tooling/labs/fraction-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

/** The first digits of a fraction, cut off and not rounded. */
const digits = (n, d, places) => Math.floor((n * 10 ** places) / d) / 10 ** places;

const hand = {
  'work 3': '2.6̇ h',
  'work 1': [digits(38, 99, 6), digits(35, 90, 6)],
  'work 2': [Math.floor(70 / 9), Math.round((16 / 9) * 100) / 100],
  'practice 1': '0.7̇',
  'practice 2': '0.141414…',
  'practice 3': '0.206206…',
  'practice 4': [digits(32, 90, 4)],
  'practice 5': (o) => !ends(o),
  'practice 6': '0.52 is a little too small',
  'practice 7': '0.5̇4̇',
  'practice 8': '0.5̇',
  'practice 9': ['73'.charAt((20 - 1) % 2)].map(Number),
  'practice 10': [Math.round((42 / 90) * 100) / 100],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  // Every sum in a hint or an ending is true.
  trueLines([...data.work, ...data.practice].flatMap((q) => [q.hint, q.ok]));
  for (const t of data.divide) assert.equal(hcf(t.n, t.d), 1, t.q);
  for (const t of data.divide) assert.ok(!ends(`[[${t.n}/${t.d}]]`), t.q);
  // No shorter block writes the same digits, and the digit before the block is another one.
  for (const t of data.dots) {
    for (let k = 1; k < t.block.length; k += 1)
      assert.notEqual(t.block.slice(k) + t.block.slice(0, k), t.block, t.q);
    assert.notEqual(t.fix.at(-1), t.block.at(-1), t.q);
  }
});
