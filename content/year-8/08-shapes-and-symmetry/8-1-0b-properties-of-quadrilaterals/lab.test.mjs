// The lab "Properties of quadrilaterals": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { degrees, figures, letter, soundFigure } from '../../../../tooling/labs/angle-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

/** An angle of the drawing, measured. */
const seen = (q, name) => letter(q.pic[1], name);

const hand = {
  'work 1': (q) => [seen(q, 'x'), seen(q, 'y')],
  'work 2': (q) => [Math.round(degrees(q.pic[1], 'DAB') + degrees(q.pic[1], 'BCD')), seen(q, 'x')],
  'practice 1': 'Rhombus',
  'practice 2': 'Kite',
  'practice 3': (o) => /Rectangle|Square|trapezium/.test(o),
  'practice 4': (q) => [seen(q, 'x')],
  'practice 5': 'Rhombus',
  'practice 6': 'A kite that is not a rhombus',
  'practice 7': (q) => [seen(q, 'x')],
  'practice 8': [34 / 4],
  'practice 9': [360 - 90 - 90 - 75],
  'practice 10': 'The diagonals cross at 90°',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const [fig, at] of figures(data)) soundFigure(fig, at);
  for (const t of data.bend) {
    assert.ok(['rectangle', 'rhombus', 'square'].includes(t.want), t.q);
    assert.ok(t.a >= 3 && t.a <= 8 && t.b >= 3 && t.b <= 7 && t.g % 10 === 0, t.q);
    // Not done at the start.
    const now = { rectangle: t.g === 90, rhombus: t.a === t.b, square: t.a === t.b && t.g === 90 };
    assert.ok(!now[t.want], t.q);
  }
  for (const t of data.sort) for (const [, group] of t.items) assert.ok(t.groups[group], t.q);
});
