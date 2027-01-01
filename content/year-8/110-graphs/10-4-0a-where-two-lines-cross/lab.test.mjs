// The lab "Where two lines cross": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { holdsAt } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

/** Where two drawn lines cross. */
const meet = ([a, b]) => {
  const x = (b.c - a.c) / (a.m - b.m);
  return [x, a.m * x + a.c];
};
const DRAWN = (q) => meet(q.pic[1].lines);
/** The one pair of whole numbers that makes both equations true. */
const PAIR = (q) => {
  const found = [];
  for (let x = -20; x <= 20; x += 1)
    for (let y = -20; y <= 20; y += 1)
      if (q.eq.split('\n').every((e) => holdsAt(e, { x, y }))) found.push([x, y]);
  assert.equal(found.length, 1, q.q);
  return found[0];
};

const hand = {
  'work 1': PAIR,
  'work 2': PAIR,
  'real 1': (q) => {
    const [[, top], [end]] = q.pic[1].lines[0].pts;
    return [top, top / end];
  },
  'real 2': '*h* = 24 − 3*t*',
  'real 3': [(50 - 20) / 5, (140 - 20) / ((50 - 20) / 5)],
  'real 4': 'Car B',
  'practice 1': DRAWN,
  'practice 2': 'Printer A',
  'practice 3': '*x* = 3 and *y* = 7 make both equations true',
  'practice 4': (q) => [q.pic[1].lines[0].m, q.pic[1].lines[0].m * 26],
  'practice 5': [0],
  'practice 6': DRAWN,
  'practice 7': (q) => {
    const at = DRAWN(q);
    assert.ok(q.eq.split('\n').every((e) => holdsAt(e, { x: at[0], y: at[1] })));
    return at;
  },
  'practice 8': PAIR,
  'practice 9': 'Before 6 minutes',
  'practice 10': (q) => [DRAWN(q)[0]],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.ride) {
    const [x, y] = meet(t.graph.lines);
    assert.equal(x, t.want, t.q);
    assert.ok(Number.isInteger((x - t.from) / t.by) && Number.isInteger(y), t.q);
  }
  const cost = (q, x) => q.pic[1].lines.map((l) => l.m * x + l.c);
  assert.deepEqual(cost(data.practice[1], 6), [14, 18]);
  assert.deepEqual(cost(data.practice[1], 4), [12, 12]);
  assert.deepEqual(cost(data.practice[8], 6), [70, 70]);
  assert.ok(cost(data.practice[8], 4)[0] > cost(data.practice[8], 4)[1]);
});
