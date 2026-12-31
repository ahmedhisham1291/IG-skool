// The lab "Interior angles of polygons": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { same } from '../../../../tooling/labs/algebra-check.mjs';
import { figures, letter, soundFigure } from '../../../../tooling/labs/angle-check.mjs';
import { checkLab, slotsOf } from '../../../../tooling/labs/plain-check.mjs';

/** These angles, measured in the drawing of the question. */
const seen =
  (...names) =>
  (q) =>
    names.map((n) => letter(q.pic[1], n));
const sum = (n) => (n - 2) * 180;
const inside = (n) => sum(n) / n;

const hand = {
  'work 1': (q) => [sum(5), letter(q.pic[1], 'x')],
  'work 2': [8 - 2, sum(8), inside(8)],
  'work 3': (q) => {
    const x = (sum(5) - 40) / 5;
    assert.equal(slotsOf(q).length, 3);
    return [sum(5), x, x + 40];
  },
  'practice 1': [sum(5) - 4 * 115],
  'practice 2': seen('x'),
  'practice 3': [sum(10), inside(10)],
  'practice 4': (o) => Number.parseInt(o, 10) % 180 === 0,
  'practice 5': [sum(8) - 7 * 140],
  'practice 6': seen('x'),
  'practice 7': [(sum(5) - 100) / 5, (sum(5) - 100) / 5 + 40],
  'practice 8': (o) =>
    360 % inside({ Triangle: 3, Square: 4, Pentagon: 5, Hexagon: 6, Octagon: 8 }[o]) === 0,
  'practice 9': [
    360 - 2 * inside(5),
    [6, 8, 9, 10, 12].find((n) => inside(n) === 360 - 2 * inside(5)),
  ],
  'practice 10': '90(2*n* − 4)',
  'practice 11': seen('a', 'b', 'c'),
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const [fig, at] of figures(data)) soundFigure(fig, at);
  assert.deepEqual(
    data.cut.map((t) => (t.each ? inside(t.want) : sum(t.want))),
    data.cut.map((t) => Number(/(\d+)°/.exec(t.q)[1])),
  );
  // Each pattern can be closed, and every polygon that fits leaves a way to go on or to take back.
  const closes = (open, may) =>
    open === 0 || may.some((n) => inside(n) <= open && closes(open - inside(n), may));
  for (const t of data.round)
    assert.ok(closes(360 - t.put.reduce((a, n) => a + inside(n), 0), t.may), t.q);
  data.practice[9].options.forEach((o, i) => assert.equal(same(o, '180(*n* − 2)'), i === 0, o));
});
