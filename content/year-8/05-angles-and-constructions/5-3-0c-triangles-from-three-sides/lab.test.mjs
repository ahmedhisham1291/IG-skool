// The lab "Triangles from three sides": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { built, figures, oneRight, soundFigure } from '../../../../tooling/labs/angle-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

/** Three lengths make a triangle when the two shorter ones together are longer than the longest. */
const closes = (...sides) => {
  const [a, b, c] = sides.sort((x, y) => x - y);
  return a + b > c;
};
const whole = Array.from({ length: 30 }, (_, i) => i + 1);

const hand = {
  'work 1': [9 - 5, 9 + 5],
  'work 2': [20 - 6 - 6, 6 + 6],
  'practice 1': (o) => closes(...o.split(', ').map(Number)),
  'practice 2': 'Draw one side with the ruler',
  'practice 3': '5.5 cm',
  'practice 4': [whole.find((n) => closes(10, 4, n))],
  'practice 5': [whole.findLast((n) => closes(10, 4, n))],
  'practice 6': 'Either: both triangles are the same size',
  'practice 7': [5.2],
  'practice 8': [18 - 5 - 7],
  'practice 9': [3, 8].filter((n) => closes(3, 8, n)),
  'practice 10': 'The arcs touch on AB: a straight line',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const [fig, at] of figures(data)) soundFigure(fig, at);
  for (const t of data.build) {
    for (const m of t.moves) oneRight(m.tiles, t.q);
    soundFigure(built(t), t.q);
  }
  for (const t of data.arms) {
    assert.ok(!closes(t.ab, t.ac, t.start), t.q);
    assert.ok(
      whole.some((n) => closes(t.ab, t.ac, n)),
      t.q,
    );
  }
  assert.ok(closes(5, 7, 6) && closes(6, 6, 8) && 4 + 5 === 9);
});
