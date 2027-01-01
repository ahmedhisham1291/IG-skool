// The lab "Recap: More constructions": every answer is worked out again here (docs/adr/0156).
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
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const middle = (n) => 360 / n;
/** All sums of angles that come from 90° and 60° by bisecting. */
const made = (() => {
  const parts = [90, 45, 22.5, 60, 30, 15, 7.5];
  return new Set(parts.flatMap((a) => [a, ...parts.map((b) => a + b)]));
})();

const hand = {
  'practice 1': 'PF',
  'practice 2': 'An arc of 17 cm from R',
  'practice 3': 'No, it must be longer',
  'practice 4': [Math.log2(60 / 7.5)],
  'practice 5': (q) => [Math.round(letter(q.pic[1], '60°')) + Math.round(letter(q.pic[1], '45°'))],
  'practice 6': [75 - 45],
  'practice 7': [9, 180 - middle(6)],
  'practice 8': [360 / 45],
  'practice 9': [8 * 2, middle(8) / 2],
  'practice 10': (o) => made.has(Number.parseFloat(o)),
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const [fig, at] of figures(data)) soundFigure(fig, at);
  const builds = [...data.right, ...data.tri, ...data.ang, ...data.poly];
  for (const t of builds) {
    for (const m of t.moves) oneRight(m.tiles, t.q);
    soundFigure(built(t), t.q);
  }
  // All sides of the finished polygons are equal: 6, 12 and 8 of them.
  const drawn = data.poly.map((t) => {
    const fig = built(t);
    const sides = fig.lines.filter((l) => l[2] === 'new').map(([a, b]) => long(fig.p[a], fig.p[b]));
    for (const s of sides) assert.ok(Math.abs(s - sides[0]) < 0.03, t.q);
    return sides.length;
  });
  assert.deepEqual(drawn, [6, 12, 8]);
  // The right-angled triangle has the sides that its task names.
  const { p } = data.tri[0].fig;
  assert.ok(Math.abs(long(p.Q, p.R) - 3.6) < 0.01 && Math.abs(long(p.P, p.R) - 6) < 0.01);
  // The shortest way is the one at right angles.
  const ways = data.practice[0].pic[1].p;
  for (const n of ['K', 'M']) assert.ok(long(ways.P, ways.F) < long(ways.P, ways[n]));
});
