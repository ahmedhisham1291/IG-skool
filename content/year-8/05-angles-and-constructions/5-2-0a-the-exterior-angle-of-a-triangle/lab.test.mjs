// The lab "The exterior angle of a triangle": every answer is worked out again here (docs/adr/0156).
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
  'work 1': seen('x', 'y'),
  'work 2': (q) => [130, letter(q.pic[1], 'x')],
  'work 3': [3, 4, 5].map((x) => (x * 360) / 12),
  'work 4': [360 - 95 - 80 - 110, 180 - (360 - 95 - 80 - 110)],
  'practice 1': seen('x'),
  'practice 2': seen('x'),
  'practice 3': '*a* and *c*',
  'practice 4': seen('x'),
  'practice 5': '70° is next to it, not far away',
  'practice 6': (q) => {
    const x = 100 / (2 + 3);
    assert.deepEqual([letter(q.pic[1], '2x'), letter(q.pic[1], '3x')], [2 * x, 3 * x]);
    return [x];
  },
  'practice 7': 'No, the third one would be 185°',
  'practice 8': [360 - 130 - 110],
  'practice 9': 'Yes, when the angle next to it is more than 90°',
  'practice 10': seen('x', 'y'),
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const [fig, at] of figures(data)) soundFigure(fig, at);
  for (const t of data.chase) soundChase(t);
  const abc = data.practice[2].pic[1];
  assert.equal(letter(abc, 'a') + letter(abc, 'c'), letter(abc, 'd'));
  assert.equal(50 + (180 - 50 - 70), 180 - 70);
  for (const t of data.outer) {
    assert.ok(t.a + t.c !== t.want && (t.want - t.a - t.c) % t.by === 0, t.q);
    if (t.equal) assert.equal((t.want / 2 - t.a) % t.by, 0, t.q);
  }
});
