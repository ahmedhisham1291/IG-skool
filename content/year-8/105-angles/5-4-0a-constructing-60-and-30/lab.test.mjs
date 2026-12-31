// The lab "Constructing 60° and 30°": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  built,
  degrees,
  figures,
  letter,
  long,
  oneRight,
  soundFigure,
} from '../../../../tooling/labs/angle-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

/** These angles, measured in the drawing of the question. */
const seen =
  (...names) =>
  (q) =>
    names.map((n) => letter(q.pic[1], n));
const size = (t) => t.match(/\d+/g).map(Number);

const hand = {
  'work 1': [180, 180 / 3],
  'work 2': [60 / 2, 60 / 4, 60 / 8],
  'work 3': [9, 9 / 2],
  'practice 1': [5],
  'practice 2': (o) => ['30°', '15°', '90°', '120°'].includes(o) && size(o)[0] % 15 === 0,
  'practice 3': (q) => {
    const { p } = q.pic[1];
    return [Math.round(4.5 * (long(p.A, p.C) / long(p.B, p.C)) * 10) / 10];
  },
  'practice 4': seen('x', 'y'),
  'practice 5': [180 - 2 * 30, (180 - 2 * 30) / 60],
  'practice 6': 'The angle is more than 60°',
  'practice 7': (o) => {
    const [a, b] = size(o);
    return (o.includes('+') ? a + b : a - b) === 150;
  },
  'practice 8': 'An arc from A that cuts both arms',
  'practice 9': [6],
  'practice 10': [90 - 60, Math.log2(60 / 30)],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const [fig, at] of figures(data)) soundFigure(fig, at);
  for (const t of data.build) {
    for (const m of t.moves) oneRight(m.tiles, t.q);
    soundFigure(built(t), t.q);
  }
  // The finished drawings really have these angles.
  const [sixty, thirty, big] = data.build.map(built);
  assert.ok(Math.abs(degrees(sixty, ['B', 'A', 'C']) - 60) < 0.3);
  assert.ok(Math.abs(degrees(thirty, ['B', 'A', 'E']) - 30) < 0.3);
  assert.ok(Math.abs(degrees(big, ['B', 'A', 'D']) - 120) < 0.3);
});
