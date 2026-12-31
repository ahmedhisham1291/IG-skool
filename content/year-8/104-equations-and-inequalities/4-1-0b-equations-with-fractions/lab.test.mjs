// The lab "Equations with fractions": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';
import { holdsAt, proved } from '../../../../tooling/labs/algebra-check.mjs';

/** Every line of a task is true for the answer in its last lines, and only the right move has no reason. */
const moves = (list, at) =>
  list.forEach((t, i) => {
    assert.equal(t.lines.length, t.moves.length + 1);
    for (const l of t.lines.flatMap((x) => x.split('\n')))
      assert.ok(holdsAt(l, at[i]), `${t.q} ${l}`);
    for (const m of t.moves) assert.equal(m.filter((x) => !x[1]).length, 1);
  });

const hand = {
  'work 1': proved,
  'work 2': (t) => holdsAt(t, { x: 6 }),
  'practice 1': proved,
  'practice 2': proved,
  'practice 3': (q) => proved({ ...q, q: q.q.replace(/\. The answer.*/, '.') }),
  'practice 4': proved,
  'practice 5': proved,
  'practice 6': proved,
  'practice 7': proved,
  'practice 8': [360 / 40],
  'practice 9': [72 / 8 - 5],
  // The choices in words, read and decided one by one.
  'practice 10': '*c* = 36 ÷ 4 = 9',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.share) {
    const n = t.total / t.each - (t.add ?? 0);
    const eq = /Solve (.+?)\./.exec(t.q)[1];
    assert.ok(holdsAt(eq, { [t.letter]: n }), t.q);
    assert.ok(n > t.start && n <= t.most);
    assert.ok(t.ok.includes(t.add ? `= ${n}.` : `÷ ${n} `), t.ok);
  }
  moves(data.move, [{ c: 8 }, { x: 9 }, { y: 8 }]);
  const last = data.practice[9];
  last.options.forEach((o, i) => {
    const c = Number(o.split('= ').pop());
    assert.equal(holdsAt('[[36/*c*]] = 4', { c: c || 144 }), i === last.a);
  });
});
