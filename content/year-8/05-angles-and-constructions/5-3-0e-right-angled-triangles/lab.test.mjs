// The lab "Right-angled triangles": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  built,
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
  'work 1': [Math.hypot(5, 12), 90],
  'work 2': [180 - 90 - 34],
  'practice 1': 'BC',
  'practice 2': 'At B',
  'practice 3': 'The arc does not reach the line',
  'practice 4': seen('x'),
  'practice 5': 'The one that makes 90° with the road',
  'practice 6': [2 * 3.5],
  'practice 7': [6 + 8 + Math.hypot(6, 8), (6 * 8) / 2],
  'practice 8': 'The hypotenuse',
  'practice 9': seen('x'),
  'practice 10': 'Both triangles are the same size',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const [fig, at] of figures(data)) soundFigure(fig, at);
  for (const t of data.build) {
    for (const m of t.moves) oneRight(m.tiles, t.q);
    soundFigure(built(t), t.q);
  }
  for (const t of data.arms) {
    if (!t.high) assert.ok(t.start < t.ab, t.q);
    else
      assert.ok(
        Number.isInteger(Math.hypot(t.ab, t.high)) && t.start < Math.hypot(t.ab, t.high),
        t.q,
      );
  }
});
