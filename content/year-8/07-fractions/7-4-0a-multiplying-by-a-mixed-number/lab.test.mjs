// The lab "Multiplying by a mixed number": every answer is worked out again here, with exact fractions (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  asMixed,
  asNumber,
  equal,
  solve,
  trueLines,
} from '../../../../tooling/labs/fraction-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 1': (q) => [9 * 7, ...asNumber('9 × [[2/3]]'), ...asNumber(q.eq)],
  'work 2': (q) => [4 * 6, ...asMixed(q.eq)],
  'practice 1': (q) => asNumber(q.eq),
  'practice 2': (q) => asNumber(q.eq),
  'practice 3': (q) => asNumber(q.eq),
  'practice 4': '7 × 4 + 7 × [[3/5]]',
  'practice 5': (q) => asMixed(q.eq),
  'practice 6': (q) => asMixed(q.eq),
  'practice 7': (q) => [8 * 3, ...asNumber(q.eq)],
  'practice 8': (q) => asMixed(q.eq),
  'practice 9': (q) => asNumber(q.eq),
  'practice 10': '7 × 3[[1/7]]',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  // Every sum in a hint or an ending is true.
  trueLines([...data.work, ...data.practice].flatMap((q) => [q.hint, q.ok]));
  for (const t of data.area) {
    const right = t.tiles.map((list) => list.filter((x) => !x[1]).map((x) => x[0]));
    right.forEach((r) => assert.equal(r.length, 1, t.q));
    equal(right[0][0], `${t.k} × ${t.w}`);
    equal(right[1][0], `${t.k} × [[${t.n}/${t.d}]]`);
    equal(right[2][0], `${t.k} × ${t.w}[[${t.n}/${t.d}]]`);
  }
  for (const o of data.practice[3].options)
    assert.equal(
      solve(o).join('/') === solve('7 × 4[[3/5]]').join('/'),
      o === data.practice[3].options[data.practice[3].a],
      o,
    );
});
