// The lab "Reordering to make wholes": every answer is worked out again here, with exact fractions (docs/adr/0156).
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
  'work 1': (q) => [...asNumber('[[4/11]] + [[7/11]]'), ...asMixed(q.eq)],
  'work 2': (q) => [...asNumber('[[6/7]] + [[1/7]]'), ...asFraction(q.eq)],
  'practice 1': (q) => asMixed(q.eq),
  'practice 2': (q) => asNumber(q.eq),
  'practice 3': (q) => asNumber(q.eq),
  'practice 4': (q) => asFraction(q.eq),
  'practice 5': '[[5/6]] + [[1/6]] − [[1/4]]',
  'practice 6': (q) => asMixed(q.eq),
  'practice 7': (q) => asNumber(q.eq),
  'practice 8': (q) => asNumber(q.eq),
  'practice 9': '6 × [[2/3]] = [[2/3]] × 6',
  'practice 10': (q) => asNumber(q.eq),
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  // Every sum in a hint or an ending is true.
  trueLines([...data.work, ...data.practice].flatMap((q) => [q.hint, q.ok]));
  // Every number has one partner at most; two whole numbers are no pair.
  for (const t of data.whole) {
    const text = ([, n, d]) => `[[${n}/${d}]]`;
    const pairs = t.cards.flatMap((a, i) =>
      t.cards.slice(i + 1).flatMap((b) => {
        if (a[2] === 1 && b[2] === 1) return [];
        const op = t.op === '×' ? '×' : a[0] === b[0] ? '+' : '−';
        return solve(`${text(a)} ${op} ${text(b)}`)[1] === 1 ? [[a, b]] : [];
      }),
    );
    assert.equal(pairs.length, Math.floor(t.cards.length / 2), t.q);
    assert.equal(new Set(pairs.flat()).size, pairs.length * 2, t.q);
  }
  for (const t of data.order) {
    for (const line of t.lines) {
      equal(t.lines[0].eq, line.eq);
      assert.equal(line.tiles.filter((x) => !x[1]).length, 1, line.eq);
    }
    equal(t.lines[0].eq, t.end);
  }
  const same = data.practice[4];
  for (const o of same.options.slice(0, 3))
    assert.equal(solve(o).join('/') === solve(same.eq).join('/'), o === same.options[same.a], o);
});
