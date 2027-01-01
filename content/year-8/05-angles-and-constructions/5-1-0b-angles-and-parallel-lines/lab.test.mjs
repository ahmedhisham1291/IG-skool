// The lab "Angles and parallel lines": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { figures, letter, soundChase, soundFigure } from '../../../../tooling/labs/angle-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

/** These angles, measured in the drawing of the question. */
const seen =
  (...names) =>
  (q) =>
    names.map((n) => letter(q.pic[1], n));

const hand = {
  'work 4': [4],
  'work 1': seen('x', 'y'),
  'work 2': seen('x', 'y'),
  'work 3': '*l* and *n*',
  'practice 1': seen('x'),
  'practice 2': seen('x'),
  'practice 3': seen('x'),
  'practice 4': 'Corresponding angles',
  'practice 5': 'Alternate angles',
  'practice 6': 'Yes, the alternate angles are equal',
  'practice 7': 'No, they make 182°',
  'practice 8': (q) => [letter(q.pic[1], '3x') / 3],
  'practice 9': [2 * 2],
  'practice 10': (q) => {
    const x = 180 / (2 + 3);
    assert.deepEqual([letter(q.pic[1], '2x'), letter(q.pic[1], '3x')], [2 * x, 3 * x]);
    return [x];
  },
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const [fig, at] of figures(data)) soundFigure(fig, at);
  for (const t of data.swing) {
    assert.ok(Number.isInteger((t.want - t.start) / t.by) && t.want !== t.start, t.q);
    assert.ok(t.want >= 40 && t.want <= 140, t.q);
  }
  for (const t of data.chase) soundChase(t);
  for (const i of [3, 4]) {
    const fig = data.practice[i].pic[1];
    assert.equal(letter(fig, 'a'), letter(fig, 'b'));
  }
  assert.ok(104 + 78 !== 180);
});
