// The lab "Recurring decimals to fractions": every answer is worked out again here, with exact fractions (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  asFraction,
  asMixed,
  equal,
  solve,
  trueLines,
} from '../../../../tooling/labs/fraction-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 1': [63 / 9, ...asFraction('0.6̇3̇')],
  'work 2': [99, ...asFraction('0.1̇2̇')],
  'work 3': [...asFraction('0.5̇'), ...asFraction('0.05̇')],
  'practice 1': asFraction('0.2̇'),
  'practice 2': asFraction('0.3̇'),
  'practice 3': asFraction('0.8̇1̇'),
  'practice 4': asFraction('0.1̇5̇'),
  'practice 5': (q) => asFraction(q.eq),
  'practice 6': asMixed('2.7̇'),
  'practice 7': 'Exactly 1',
  'practice 8': asFraction('0.03̇'),
  'practice 9': '0.4̇ = [[4/9]]',
  'practice 10': asFraction('0.1̇08̇'),
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  // Every sum in a hint or an ending is true.
  trueLines([...data.work, ...data.practice].flatMap((q) => [q.hint, q.ok]));
  equal('0.9̇', '1');
  equal('0.4̇', '[[4/9]]');
  for (const t of data.block) {
    const [below, block, size] = t.unit;
    assert.deepEqual(solve(`[[${block}/${10 ** size - 1}]]`), [1, below], t.q);
    assert.ok(Number.isInteger(t.want / block) && t.want > block, t.q);
    assert.ok(t.q.replaceAll('\u0307', '').includes(`0.${t.want}`), t.q);
  }
  // One digit repeats: ninths. In the 9 times table: elevenths. Another block of two: ninety-ninths.
  for (const t of data.which) {
    t.groups.forEach((g) => equal(...g.split(' = ')));
    for (const [text, group] of t.items) {
      const block = text.replaceAll('\u0307', '').slice(2);
      assert.equal(group, block.length === 1 ? 0 : Number(block) % 9 ? 2 : 1, text);
    }
  }
});
