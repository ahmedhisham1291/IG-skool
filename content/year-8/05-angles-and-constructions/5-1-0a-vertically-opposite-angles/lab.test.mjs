// The lab "Vertically opposite angles": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  degrees,
  figures,
  letter,
  soundChase,
  soundFigure,
} from '../../../../tooling/labs/angle-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

/** These angles, measured in the drawing of the question. */
const seen =
  (...names) =>
  (q) =>
    names.map((n) => letter(q.pic[1], n));

const hand = {
  'work 1': (q) => [letter(q.pic[1], '2x+10'), (70 - 10) / 2],
  'work 2': seen('x', 'y'),
  'practice 1': seen('x'),
  'practice 2': seen('x'),
  'practice 3': '*a* and *c*',
  'practice 4': 'No, the lines are not straight through the point',
  'practice 5': seen('x'),
  'practice 6': (q) => [letter(q.pic[1], '3x') / 3],
  'practice 7': (q) => [180 / (5 + 4) + 0 * letter(q.pic[1], '5x')],
  'practice 8': seen('?'),
  'practice 9': [[90, 180 - 90, 90, 180 - 90].filter((n) => n === 90).length],
  'practice 10': [150 / 2, 180 - 150 / 2],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const [fig, at] of figures(data)) soundFigure(fig, at);
  for (const t of data.swing) {
    assert.ok(Number.isInteger((t.want - t.start) / t.by) && t.want !== t.start, t.q);
    assert.ok(t.want >= 40 && t.want <= 140, t.q);
  }
  for (const t of data.chase) soundChase(t);
  assert.deepEqual(
    data.swing.map((t) => (180 - t.want) / t.want),
    [50 / 130, 1, 3],
  );
  // The lines of question 4 do not go straight on.
  const { arcs, p } = data.practice[3].pic[1];
  assert.ok(Math.abs(degrees({ p }, arcs[1]) - 50) > 20);
  const seven = data.practice[6].pic[1];
  assert.deepEqual([letter(seven, '5x'), letter(seven, '4x')], [100, 80]);
});
