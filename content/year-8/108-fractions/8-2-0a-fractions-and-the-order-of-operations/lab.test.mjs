// The lab "Fractions and the order of operations": every answer is worked out again here, with exact fractions (docs/adr/0156).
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

const SUM = (q) => asFraction(q.eq);

const hand = {
  'work 1': (q) => [...asFraction('([[3/4]])^{2}'), ...asNumber(q.eq)],
  'work 2': (q) => [...asFraction('1[[3/4]]'), ...asMixed(q.eq)],
  'work 4': (q) => [6 - (2 + 2), ...asMixed(q.eq)],
  'work 3': [...asMixed('1[[1/4]] + [[1/2]]'), ...asMixed('2 × (1[[1/4]] + [[1/2]])')],
  'practice 1': SUM,
  'practice 2': SUM,
  'practice 3': SUM,
  'practice 4': asMixed('(1[[1/2]])^{2} + 1[[1/2]] × 2[[2/3]]'),
  'practice 5': '1 − [[1/3]]',
  'practice 6': SUM,
  'practice 7': SUM,
  'practice 8': asMixed('12 − 3[[3/4]] − 4[[5/6]]'),
  'practice 9': asFraction('([[1/2]])^{2} + [[1/2]] × [[2/3]]'),
  'practice 10': '([[1/4]] + [[1/2]]) × [[1/2]]',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  // Every sum in a hint or an ending is true.
  trueLines([...data.work, ...data.practice].flatMap((q) => [q.hint, q.ok]));
  data.practice[9].options.forEach((o, i) =>
    assert.equal(solve(o).join('/') === '3/8', i === data.practice[9].a, o),
  );
  for (const t of data.order) {
    for (const line of t.lines) {
      equal(t.lines[0].eq, line.eq);
      assert.equal(line.tiles.filter((x) => !x[1]).length, 1, line.eq);
    }
    for (const side of t.end.split(' = ')) equal(t.lines[0].eq, side);
  }
  equal('[[4/5]] ÷ ([[2/5]] × [[1/2]])', '4');
});
