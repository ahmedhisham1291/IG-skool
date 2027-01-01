// The lab "Terminating or recurring": every answer is worked out again here, with exact fractions (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  asFraction,
  asNumber,
  ends,
  solve,
  trueLines,
} from '../../../../tooling/labs/fraction-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 1': [Math.log2(40 / 5), 5, ...asNumber('[[13/40]]')],
  'work 2': [...asFraction('[[12/75]]'), ...asNumber('[[12/75]]')],
  'work 3': [...asNumber('[[3/40]]'), ...asNumber('[[41/40]]')],
  'work 4': ends,
  'practice 1': ends,
  'practice 2': '0.72̇',
  'practice 3': (o) => ends(`[[${Number.parseInt(o, 10)}/60]]`),
  'practice 4': [...asFraction('[[21/28]]'), ...asNumber('[[21/28]]')],
  'practice 5': 'Sometimes',
  'practice 6': 'It terminates: it is [[2/5]]',
  'practice 7': [(4 * 99) / 11],
  'practice 8': [Array.from({ length: 12 }, (_, i) => i + 1).find((n) => ends(`[[${n}/12]]`))],
  'practice 9': (o) => !ends(`[[1/${o}]]`),
  'practice 10': '0.4̇5̇',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  // Every sum in a hint or an ending is true.
  trueLines([...data.work, ...data.practice].flatMap((q) => [q.hint, q.ok]));
  assert.deepEqual(
    data.primes.map((t) => ends(`[[${t.n}/${t.d}]]`)),
    [true, false, true, false],
  );
  assert.deepEqual(
    data.divide.map((t) => ends(`[[${t.n}/${t.d}]]`)),
    [true, false, false, false],
  );
  const values = data.practice[9].options.map((o) => solve(o)[0] / solve(o)[1]);
  assert.equal(values.indexOf(Math.max(...values)), data.practice[9].a);
  assert.equal(
    solve(data.practice[1].options[data.practice[1].a])[0] /
      solve(data.practice[1].options[data.practice[1].a])[1],
    0.65 / 0.9,
  );
});
