// The lab "Constructing 45°": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  built,
  degrees,
  figures,
  letter,
  oneRight,
  soundFigure,
} from '../../../../tooling/labs/angle-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

/** These angles, measured in the drawing of the question. */
const seen =
  (...names) =>
  (q) =>
    names.map((n) => letter(q.pic[1], n));

const hand = {
  'work 1': [90 / 2, 90 / 4],
  'work 2': [180 - 90, (180 - 90) / 2],
  'work 3': [90 + 45, 45 + 30, 45 + 60],
  'practice 1': seen('x', 'y'),
  'practice 2': 'More than half of the line',
  // 90, 45 and 22.5 are multiples of 22.5; 30 and 60 are not.
  'practice 3': (o) => (Number.parseFloat(o) / 22.5) % 1 === 0,
  'practice 4': [9 / 2],
  'practice 5': 'Join the two crossings: 90°',
  'practice 6': [5, 90],
  'practice 7': [75 - 45, 2 * (75 - 45)],
  'practice 8': [180 - 45],
  'practice 9': [180 - 360 / 8],
  'practice 10': '5.625°',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const [fig, at] of figures(data)) soundFigure(fig, at);
  for (const t of data.build) {
    for (const m of t.moves) oneRight(m.tiles, t.q);
    soundFigure(built(t), t.q);
  }
  const [half, , quarter] = data.build.map(built);
  assert.ok(Math.abs(degrees(half, ['R', 'M', 'T']) - 90) < 0.3);
  assert.ok(Math.abs(degrees(half, ['R', 'M', 'E']) - 45) < 0.3);
  assert.ok(Math.abs(degrees(quarter, ['B', 'A', 'E']) - 22.5) < 0.3);
  assert.equal(45 / 2 / 2 / 2, 5.625);
});
