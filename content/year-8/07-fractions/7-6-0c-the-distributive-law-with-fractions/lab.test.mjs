// The lab "The distributive law with fractions": every answer is worked out again here, with exact fractions (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { asNumber, equal, solve, trueLines } from '../../../../tooling/labs/fraction-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 1': (q) => [17 + 4, ...asNumber(q.eq)],
  'work 2': (q) => [29 - 13, ...asNumber(q.eq)],
  'practice 1': (q) => asNumber(q.eq),
  'practice 2': '7',
  'practice 3': (q) => asNumber(q.eq),
  'practice 4': (q) => asNumber(q.eq),
  'practice 5': '[[2/7]] × (6 + 1)',
  'practice 6': (q) => asNumber(q.eq),
  'practice 7': (q) => asNumber(q.eq),
  'practice 8': (q) => asNumber(q.eq),
  'practice 9': (q) => [...asNumber('12 × [[3/4]]'), ...asNumber(q.eq)],
  'practice 10': '[[3/4]] × 9 + [[4/3]] × 7',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  // Every sum in a hint or an ending is true.
  trueLines([...data.work, ...data.practice].flatMap((q) => [q.hint, q.ok]));
  // Every line of both ways has the value of the sum.
  for (const t of data.way)
    for (const [name, lines] of t.ways)
      for (const line of lines.filter((l) => /^[^=,]+$/.test(l) && !/[a-z]/.test(l)))
        assert.deepEqual(solve(line), solve(t.ways[0][1].at(-1)), `${t.q} ${name} ${line}`);
  for (const t of data.order) {
    for (const line of t.lines) {
      equal(t.lines[0].eq, line.eq);
      assert.equal(line.tiles.filter((x) => !x[1]).length, 1, line.eq);
    }
    equal(t.lines[0].eq, t.end);
  }
  const same = data.practice[4];
  for (const o of same.options)
    assert.equal(solve(o).join('/') === solve(same.eq).join('/'), o === same.options[same.a], o);
});
