// The lab "The angle bisector": every answer is worked out again here (docs/adr/0156).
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

const hand = {
  'work 1': [76 / 2],
  'work 2': [104 / 2, 104 / 2 / 2],
  'work 3': 'They meet in one point inside the triangle',
  'practice 1': [134 / 2],
  'practice 2': (q) => [2 * letter(q.pic[1], '29°')],
  'practice 3': 'An arc from the vertex that cuts both arms',
  'practice 4': 'The line is nearer to one arm',
  'practice 5': [90 / 2],
  'practice 6': [180 / 2],
  'practice 7': [5],
  'practice 8': 'Kite',
  'practice 9': (q) => [letter(q.pic[1], '42°'), (42 - 10) / 2],
  'practice 10': [Math.log2(60 / 15)],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const [fig, at] of figures(data)) soundFigure(fig, at);
  // The three points and more lie on the line that is drawn at the end, and no other point of the grid does.
  for (const t of data.equal) {
    const [[x1, y1], [x2, y2]] = t.ends;
    let found = 0;
    for (let x = 0; x <= t.size[0]; x += 1)
      for (let y = 0; y <= t.size[1]; y += 1) {
        const [d, e] = t.arms.map(([a, b]) => Math.abs(a * y - b * x) / Math.hypot(a, b));
        const on = Math.abs((x2 - x1) * (y - y1) - (y2 - y1) * (x - x1)) < 1e-9;
        assert.equal(Math.abs(d - e) < 1e-9, on, `${t.q} ${x} ${y}`);
        if (on && d > 0) found += 1;
      }
    assert.ok(found >= t.need, t.q);
  }
  for (const t of data.build) {
    for (const m of t.moves) oneRight(m.tiles, t.q);
    soundFigure(built(t), t.q);
  }
  const { p } = data.practice[7].pic[1];
  assert.ok(Math.abs(long(p.B, p.D) - long(p.B, p.E)) < 0.01);
  assert.ok(Math.abs(long(p.D, p.F) - long(p.E, p.F)) < 0.01);
  assert.ok(long(p.B, p.D) - long(p.D, p.F) > 0.5);
});
