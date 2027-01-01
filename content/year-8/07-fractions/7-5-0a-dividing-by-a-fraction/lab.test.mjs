// The lab "Dividing by a fraction": every answer is worked out again here, with exact fractions (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  asFraction,
  asMixed,
  asNumber,
  equal,
  solve,
  trueLines,
} from '../../../../tooling/labs/fraction-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 1': (q) => [16 * 5, ...asNumber(q.eq)],
  'work 2': (q) => [7 * 9, ...asMixed(q.eq)],
  'practice 1': (q) => asNumber(q.eq),
  'practice 2': (q) => asNumber(q.eq),
  'practice 3': '20 × [[8/5]]',
  'practice 4': (q) => asNumber(q.eq),
  'practice 5': (q) => asMixed(q.eq),
  'practice 6': 'A little more than 6',
  'practice 7': (q) => asMixed(q.eq),
  'practice 8': (q) => asNumber(q.eq),
  'practice 9': [Math.floor(5 / (2 / 3))],
  'practice 10': asFraction('8 ÷ 12'),
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  // Every sum in a hint or an ending is true.
  trueLines([...data.work, ...data.practice].flatMap((q) => [q.hint, q.ok]));
  for (const t of data.fit) {
    const rest = (t.whole * t.d) % t.n;
    const right = t.tiles.filter((x) => !x[1]);
    assert.equal(right.length, rest ? 1 : 0, t.q);
    if (rest) equal(right[0][0], `${t.whole} ÷ [[${t.n}/${t.d}]]`);
  }
  for (const t of data.order) {
    for (const line of t.lines) {
      equal(t.lines[0].eq, line.eq);
      assert.equal(line.tiles.filter((x) => !x[1]).length, 1, line.eq);
    }
    equal(t.lines[0].eq, t.end);
  }
  for (const o of data.practice[2].options)
    assert.equal(
      solve(o).join('/') === solve('20 ÷ [[5/8]]').join('/'),
      o === data.practice[2].options[data.practice[2].a],
      o,
    );
});
