// The lab "Solving two-sided inequalities": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';
import { holdsAt, lineSays, sameRange } from '../../../../tooling/labs/algebra-check.mjs';

/** All integers that fit. */
const whole = (eq, letter) =>
  Array.from({ length: 81 }, (_, i) => i - 40).filter((v) => holdsAt(eq, { [letter]: v }));
/** The two ends of the numbers that fit, open or closed. */
const ends = (q) => {
  const [, eq, letter] = /^Solve (.*\*([a-z])\*.*?)\. /.exec(q.q);
  const fits = (v) => holdsAt(eq, { [letter]: v });
  const all = Array.from({ length: 161 }, (_, i) => i / 2 - 40).filter(fits);
  const [lo, hi] = [all[0], all.at(-1)];
  return [fits(lo - 0.01) ? lo - 0.5 : lo, fits(hi + 0.01) ? hi + 0.5 : hi];
};
const options = (q, eq) =>
  q.options.forEach((o, i) =>
    assert.equal(o.includes('*') && sameRange(eq, o, 'x'), i === q.a, `${q.q}: ${o}`),
  );

const hand = {
  'work 1': ends,
  'work 2': ends,
  'work 3': ends,
  'practice 1': ends,
  'practice 2': ends,
  'practice 4': () => [whole('6 < 3*n* ≤ 18', 'n').length],
  'practice 5': ends,
  'practice 7': () => ends({ q: 'Solve 18 < 2*x* + 2 × 5 ≤ 30. ' }),
  'practice 8': () => {
    const all = whole('−2.5 ≤ *x* − 1 < 3', 'x');
    return [all[0], all.at(-1)];
  },
  // The choices in words, read and decided one by one.
  'practice 3': '1 < *x* + 2 ≤ 5',
  'practice 6': '−2 ≤ *x* < 4',
  'practice 9': 'One',
  'practice 10': '−2 < *x* ≤ 4',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.move) {
    const letter = t.lines[0].includes('*n*') ? 'n' : 'x';
    for (const l of t.lines) assert.ok(sameRange(t.lines[0], l, letter), l);
    for (const m of t.moves) assert.equal(m.filter((x) => !x[1]).length, 1);
  }
  for (const t of data.fit) {
    assert.ok(sameRange(t.eq, lineSays(t, 'x'), 'x') && sameRange(t.eq, t.join, 'x'), t.q);
    assert.ok(t.q.includes(t.eq));
  }
  options(data.practice[2], lineSays(data.practice[2].pic[1], 'x'));
  options(data.practice[5], '−4 < −*x* ≤ 2');
  options(data.practice[9], '1 < *x* + 3 ≤ 7');
  assert.equal(whole('5 < 2*x* < 7', 'x').length, data.practice[8].a);
});
