// The lab "Finding the function": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const round = (x, places = 6) => Math.round(x * 10 ** places) / 10 ** places;
/** The pairs of a table. */
const pairs = (q) => {
  const [x, y] = q.pic[1].map((r) => r.slice(1).map((t) => Number(t.replace('−', '-'))));
  return x.map((v, i) => [v, y[i]]).filter((p) => !Number.isNaN(p[1]));
};
/** The function ax + b that fits every pair. */
const fits = (list) => {
  const [[x1, y1], [x2, y2]] = list;
  const a = round((y2 - y1) / (x2 - x1));
  const b = round(y1 - a * x1);
  for (const [x, y] of list) assert.equal(round(a * x + b), y);
  return [a, b];
};

const hand = {
  'work 1': (q) => [fits(pairs(q))[0], -fits(pairs(q))[1]],
  'work 2': [(34 - 14) / (7 - 3), 5 * 3 - 14],
  'practice 1': (q) => [fits(pairs(q))[0]],
  'practice 2': (q) => [fits(pairs(q))[1]],
  'practice 3': (q) => fits(pairs(q)),
  'practice 4': (q) => [fits(pairs(q))[0], -fits(pairs(q))[1]],
  'practice 5': (q) => fits(pairs(q)),
  'practice 6': '*y* = 3*x* + 1',
  'practice 7': (q) => [fits(pairs(q))[1] / 5],
  'practice 8': (q) => [fits(pairs(q))[0] * 7 + fits(pairs(q))[1]],
  'practice 9': (q) => [fits(pairs(q))[1], -fits(pairs(q))[0]],
  'practice 10': (o) => {
    const [, a, b] = /(\d*)\*x\*(?: \+ (\d+))?/.exec(o);
    return Number(a || 1) * 3 + Number(b ?? 0) === 12;
  },
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.match) {
    const [a, b] = fits(t.pairs);
    for (const [v, x] of [
      [t.a, a],
      [t.b, b],
    ])
      assert.ok(x >= v.from && x <= v.to && Number.isInteger((x - v.start) / v.by), t.q);
    assert.ok(t.a.start !== a || t.b.start !== b, t.q);
  }
  assert.ok(3 * 2 + 1 === 7 && 3 * 6 + 1 === 19);
});
