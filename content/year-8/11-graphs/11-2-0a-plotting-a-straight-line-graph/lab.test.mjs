// The lab "Plotting a straight-line graph": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';
import { at, back, points, read, rule } from '../../../../tooling/labs/graph-check.mjs';

/** The x of each box, read from the words before it: "*x* = −2: ". */
const inputs = (q) =>
  q.parts
    .filter((p) => typeof p === 'string' && /= −?[\d.]+: $/.test(p))
    .map((p) => Number(/= (−?[\d.]+): $/.exec(p)[1].replace('−', '-')));
/** The function of a question at each of its x. */
const table = (q) => inputs(q).map((x) => at(rule(q), x));
/** The first line that is drawn in the picture of a question. */
const drawn = (q, i = 0) => q.pic[1].lines[i];

const hand = {
  'work 1': table,
  'work 2': table,
  'work 3': (q) => [at(rule(q), 0), back(rule(q), 0)],
  'practice 1': table,
  'practice 2': (q) => [at(rule(q), 0), back(rule(q), 0)],
  'practice 3': (q) => inputs(q).map((x) => read(drawn(q), x)),
  'practice 5': (q) => [at(rule(q), 4), at(rule(q), -1), back(rule(q), 3)],
  'practice 6': (q) => {
    const [xs, ys] = q.pic[1].map((r) => r.slice(1).map((t) => Number(t.replace('−', '-'))));
    const wrong = xs.filter((x, i) => ys[i] !== at(rule(q), x));
    assert.equal(wrong.length, 1);
    return [wrong[0], at(rule(q), wrong[0])];
  },
  'practice 7': (t) => points(t).every(([x, y]) => y === 2 * x + 30),
  'practice 8': (q) => inputs(q).map((x) => 9 - x),
  'practice 9': (q) => q.pic[1].dots[0].slice(0, 2),
  // The choices in words, read and decided one by one.
  'practice 4': 'B',
  'practice 10': 'Work out that *y* again',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.plot) {
    assert.deepEqual(rule(t), { m: t.m, c: t.c });
    for (const x of t.xs) {
      const y = at(t, x);
      assert.ok(y >= t.grid.y[0] && y <= t.grid.y[1] && y % t.by === 0, `${t.q} ${x}`);
    }
  }
  for (const t of data.pick) {
    assert.deepEqual(rule(t), t.line);
    for (const [x, y, why] of t.pts)
      assert.equal(at(t.line, x) === y, why === '', `${t.q} ${x}, ${y}`);
  }
  // Three lines, one question: the function in the question is the line with that letter.
  const which = data.practice[3];
  assert.deepEqual({ m: drawn(which, which.a).m, c: drawn(which, which.a).c }, rule(which));
});
