// The lab "Calculating angles": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  figures,
  letter,
  long,
  soundChase,
  soundFigure,
} from '../../../../tooling/labs/angle-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

/** These angles, measured in the drawing of the question. */
const seen =
  (...names) =>
  (q) =>
    names.map((n) => letter(q.pic[1], n));
const base = (top) => (180 - top) / 2;

const hand = {
  'work 1': (q) => {
    const x = (360 - 10 - 20 - 30) / 4;
    assert.ok(Math.abs(letter(q.pic[1], 'x+30') - x - 30) < 0.6);
    return [10 + 20 + 30, 360, x];
  },
  'work 2': seen('x', 'y'),
  'work 3': seen('x', 'y'),
  'practice 1': seen('x', 'y', 'z'),
  'practice 2': seen('x'),
  'practice 3': [(360 - 100 - 60) / 2],
  'practice 4': [base(110), base(130), base(110) + base(130)],
  'practice 5': 'Alternate angles',
  'practice 6': 'No',
  'practice 7': (q) => [180 - 45 - 72, letter(q.pic[1], 'x')],
  'practice 8': seen('x'),
  'practice 9': [360 - 110 - 85 - 95],
  'practice 10': 'It is a parallelogram',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const [fig, at] of figures(data)) soundFigure(fig, at);
  for (const t of data.chase) soundChase(t);
  const { p } = data.practice[3].pic[1];
  for (const k of ['A', 'B', 'C']) assert.ok(Math.abs(long(p.O, p[k]) - 4) < 0.02);
  assert.ok(Math.abs(letter(data.practice[4].pic[1], 'a') - 62) < 0.6);
  assert.equal(180 - 45 - 72, 63);
  assert.equal(360 - 70 - 110 - 70, 110);
});
