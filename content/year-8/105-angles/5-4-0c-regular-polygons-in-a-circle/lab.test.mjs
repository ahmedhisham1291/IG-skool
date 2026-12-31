// The lab "Regular polygons in a circle": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  built,
  figures,
  letter,
  long,
  oneRight,
  soundFigure,
} from '../../../../tooling/labs/angle-check.mjs';
import { checkLab, slotsOf } from '../../../../tooling/labs/plain-check.mjs';

const middle = (n) => 360 / n;
const inside = (n) => 180 - 360 / n;

const hand = {
  'work 1': [middle(6), middle(8), middle(12)],
  'work 2': [(180 - middle(6)) / 2, 4, 6 * 4],
  'work 3': [middle(12), inside(12)],
  'practice 1': [360 / 36],
  'practice 2': (q) => {
    assert.ok(Math.abs(letter(q.pic[1], 'x') - (180 - middle(8)) / 2) < 0.2);
    return [(180 - middle(8)) / 2];
  },
  'practice 3': [7, 6 * 7],
  'practice 4': [6 / 2, middle(3)],
  'practice 5': (o) => ['Triangle', 'Hexagon', 'Dodecagon'].includes(o),
  'practice 6': 'The opening was not exactly the radius',
  'practice 7': [middle(4), middle(4) / 2, inside(8)],
  'practice 8': (q) => {
    const [six, round] = slotsOf(q);
    assert.ok(six === 6 * 5 && Math.abs(round - 2 * 3.14 * 5) < 1e-9);
    return [six, round];
  },
  'practice 9': 'On both ends of the diameter',
  'practice 10': [360 / 15, 180 - 15],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const [fig, at] of figures(data)) soundFigure(fig, at);
  for (const t of data.build) {
    for (const m of t.moves) oneRight(m.tiles, t.q);
    soundFigure(built(t), t.q);
  }
  // All sides of the finished polygons are equal: six, four and eight of them.
  const drawn = data.build.map((t) => {
    const fig = built(t);
    const sides = fig.lines.filter((l) => l[2] === 'new').map(([a, b]) => long(fig.p[a], fig.p[b]));
    for (const s of sides) assert.ok(Math.abs(s - sides[0]) < 0.03, t.q);
    return sides.length;
  });
  assert.deepEqual(drawn, [6, 4, 8]);
});
