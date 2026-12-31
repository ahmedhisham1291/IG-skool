// The lab "Joining inequalities": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { holdsAt, lineSays, sameRange } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 3': [4 * 2, 4 + 9],
  'practice 5': [9 * 7],
  'practice 6': [1 - 5],
  'practice 7': [48 / 6],
  // The choices in words, read and decided one by one.
  'work 1': '12 < *k* < 18',
  'work 2': '9 ≥ *y* > 2',
  'practice 1': '0 ≤ *y* ≤ 4',
  'practice 2': '10 ≤ *x* < 38',
  'practice 3': '0 ≤ *y* < 10',
  'practice 4': 'No, it is −4 ≤ *y* ≤ 1',
  'practice 8': '−5 < *x* ≤ 2',
  'practice 9': 'No, no number fits both',
  'practice 10': '5*x* ≥ 15',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.fits) {
    assert.ok(sameRange(t.eq, lineSays(t, t.letter), t.letter), t.eq);
    if (t.join) assert.ok(sameRange(t.join, t.eq, t.letter), t.join);
    const all = Array.from({ length: t.to - t.from + 1 }, (_, i) => t.from + i);
    const good = all.filter((v) => t.eq.split(' and ').every((s) => holdsAt(s, { [t.letter]: v })));
    assert.ok(good.length > 2 && good.length < all.length);
  }
  const only = (q, says, letter) =>
    q.options.forEach((o, i) =>
      assert.equal(sameRange(o.replace(/^(?:No, it is|Yes,) /, ''), says, letter), i === q.a, o),
    );
  const p = data.practice;
  only(data.work[0], '*k* < 18 and *k* > 12', 'k');
  only(data.work[1], '2 < *y* ≤ 9', 'y');
  only(p[0], '*y* ≤ 4 and *y* ≥ 0', 'y');
  only(p[1], '*x* ≥ 10 and *x* < 38', 'x');
  only(p[2], '10 > *y* ≥ 0', 'y');
  only(p[7], lineSays(p[7].pic[1], 'x'), 'x');
  only(p[9], '*x* ≥ 3', 'x');
  assert.ok(sameRange('1 ≥ *y* ≥ −4', '−4 ≤ *y* ≤ 1', 'y'));
  for (let x = -20; x <= 20; x += 0.5) assert.ok(!(x < 2 && x > 6));
});
