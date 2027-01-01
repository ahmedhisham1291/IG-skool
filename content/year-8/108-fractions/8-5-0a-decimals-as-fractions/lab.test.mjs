// The lab "Decimals as fractions": every answer is worked out again here, with exact fractions (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  asFraction,
  asNumber,
  solve,
  trueLines,
} from '../../../../tooling/labs/fraction-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const NUMBER = (q) => asNumber(q.eq);

const hand = {
  'work 1': [...asFraction('1.25'), ...asNumber('1.25 × 16')],
  'work 2': [...asFraction('0.75'), ...asNumber('18 ÷ 0.75')],
  'work 3': (q) => [...asFraction('0.6'), ...asNumber(q.eq)],
  'work 4': (q) => [...asFraction('2.5 × 4.5'), ...asNumber(q.eq)],
  'practice 1': asFraction('0.35'),
  'practice 2': (o) => String(solve(o)) === String(solve('0.45')),
  'practice 3': NUMBER,
  'practice 4': NUMBER,
  'practice 5': asNumber('4.5 × 1.5 × 16'),
  'practice 6': (q) => asFraction(q.eq),
  'practice 7': NUMBER,
  'practice 8': (q) => asFraction(q.eq),
  'practice 9': asFraction('[[1/2]] × 0.75 × 1.6'),
  'practice 10': NUMBER,
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  // Every sum in a hint or an ending is true.
  trueLines([...data.work, ...data.practice].flatMap((q) => [q.hint, q.ok]));
  for (const t of data.part) {
    const [n, d] = solve(String(t.dec));
    assert.ok(d <= 10 && Number.isInteger(t.of / d), t.q);
    assert.ok(t.q.includes(`${t.dec} of ${t.of}`), t.q);
    assert.ok(t.ok.endsWith(`= ${(n * t.of) / d}.`), t.ok);
  }
});
