// The lab "Rearranging to y = mx + c": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc, holdsAt } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

/** Gradient and intercept of a straight line, from the values of both sides at three points. */
const line = (eq) => {
  const [left, right] = eq.split(' = ');
  const gap = (x, y) => calc(left, { x, y }) - calc(right, { x, y });
  const c0 = gap(0, 0);
  const byX = gap(1, 0) - c0;
  const byY = gap(0, 1) - c0;
  return [-byX / byY + 0, -c0 / byY + 0].map((n) => Math.round(n * 1e9) / 1e9);
};
const near = (a, b) => a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) < 1e-6, `${a} and ${b}`));
const READ = (q) => line(q.eq);

const hand = {
  'work 1': READ,
  'work 2': [3, 2, 7],
  'practice 1': READ,
  'practice 2': READ,
  'practice 3': [1, 4, 5],
  'practice 4': READ,
  'practice 5': '6*x* − 2*y* = 5',
  'practice 6': '*y* = 3*x* + [[4/3]]',
  'practice 7': 'They are the same line',
  'practice 8': (q) => [line(q.eq)[1]],
  'practice 9': '3*x* − *y* = 2',
  'practice 10': READ,
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  near(line(data.work[1].eq), [-3 / 2, 7]);
  near(line(data.practice[2].eq), [-1 / 4, 5]);
  for (const t of data.turn) {
    // Every line of the way is the same straight line.
    const want = line(t.lines[0].eq);
    for (const l of [...t.lines.map((s) => s.eq), t.end]) near(line(l), want);
    for (const l of t.lines) assert.equal(l.tiles.filter((x) => !x[1]).length, 1, l.eq);
  }
  for (const [eq, group] of data.same[0].items) near([line(eq)[0]], [group ? -5 : 5]);
  const parallel = data.practice[4];
  parallel.options.forEach((o, i) =>
    assert.equal(Math.abs(line(o)[0] - 3) < 1e-9, i === parallel.a, o),
  );
  const third = data.practice[5];
  third.options.forEach((o, i) => {
    if (!o.startsWith('*y*')) return;
    assert.equal(String(line(o)) === String(line(third.eq)), i === third.a, o);
  });
  const [one, two] = data.practice[6].eq.split('\n').map(line);
  near(one, two);
  const drawn = data.practice[8];
  const { m, c } = drawn.pic[1].lines[0];
  drawn.options.forEach((o, i) =>
    assert.equal(
      holdsAt(o, { x: 1, y: m + c }) && holdsAt(o, { x: 2, y: 2 * m + c }),
      i === drawn.a,
      o,
    ),
  );
});
