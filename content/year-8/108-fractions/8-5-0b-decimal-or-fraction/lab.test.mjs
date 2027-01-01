// The lab "Decimal or fraction?": every answer is worked out again here, with exact fractions (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  asFraction,
  asMixed,
  asNumber,
  ends,
  equal,
  trueLines,
} from '../../../../tooling/labs/fraction-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const NUMBER = (q) => asNumber(q.eq);

const hand = {
  'work 1': (q) => [...asNumber('[[3/4]]'), ...asNumber(q.eq)],
  'work 2': (q) => [...asFraction('0.8'), ...asFraction(q.eq)],
  'practice 1': NUMBER,
  'practice 2': (q) => asFraction(q.eq),
  'practice 3': (o) => !ends(o),
  'work 3': (q) => [...asNumber('[[3/4]] + 1.25'), ...asNumber(q.eq)],
  'practice 4': asNumber('[[1/2]] × 3[[1/5]] × 2.5^{2}'),
  'practice 5': NUMBER,
  'practice 6': asMixed('[[2/3]] + 0.5'),
  'practice 7': NUMBER,
  'practice 8': asNumber('2 × 0.9 ÷ 1[[1/5]]'),
  'practice 9': NUMBER,
  'practice 10': 'Fractions, because [[4/7]] recurs',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  // Every sum in a hint or an ending is true.
  trueLines([...data.work, ...data.practice].flatMap((q) => [q.hint, q.ok]));
  for (const t of data.way) {
    const sum = /Work out (.*) in two ways/.exec(t.q)[1];
    for (const [, lines] of t.ways) {
      const end = lines.at(-1).replace('= ', '');
      if (!end.includes('≈')) equal(sum, end);
      for (const l of lines) if (l.startsWith('= ') && !l.includes('…')) equal(sum, l.slice(2));
    }
  }
  assert.ok(!ends('[[4/7]]'));
});
