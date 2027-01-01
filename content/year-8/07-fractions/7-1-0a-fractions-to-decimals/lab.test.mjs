// The lab "Fractions to decimals": every answer is worked out again here, with exact fractions (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  asFraction,
  ends,
  equal,
  hcf,
  solve,
  trueLines,
} from '../../../../tooling/labs/fraction-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 1': [19 * 5, 19 / 20],
  'work 2': [7 / 40, 4 + 7 / 40],
  'practice 1': [9 / 10],
  'practice 2': [13 / 50],
  'practice 3': '4 ÷ 9',
  'practice 4': [1 / 40],
  'practice 5': '0.7',
  'practice 6': '[[9/8]]',
  'practice 7': [...asFraction('[[12/15]]'), 12 / 15],
  'practice 8': [5 + 7 / 20],
  'practice 9': 'He divided 4 by 3',
  'practice 10': [33 / 40],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  // Every sum in a hint or an ending is true.
  trueLines([...data.work, ...data.practice].flatMap((q) => [q.hint, q.ok]));
  for (const t of data.divide) assert.equal(hcf(t.n, t.d), 1, t.q);
  for (const t of data.divide) assert.ok(ends(`[[${t.n}/${t.d}]]`), t.q);
  // Every line of both ways has the value of the sum.
  for (const t of data.way)
    for (const [name, lines] of t.ways)
      for (const line of lines.filter((l) => /^[^=,]+$/.test(l) && !/[a-z]/.test(l)))
        assert.deepEqual(solve(line), solve(t.ways[0][1].at(-1)), `${t.q} ${name} ${line}`);
});
