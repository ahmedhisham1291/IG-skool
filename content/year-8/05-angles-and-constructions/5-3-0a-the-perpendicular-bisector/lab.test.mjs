// The lab "The perpendicular bisector": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  built,
  figures,
  long,
  oneRight,
  soundFigure,
} from '../../../../tooling/labs/angle-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 1': [9 / 2, 90],
  'work 2': [7.5, 7.5 + 7.5 + 9],
  'practice 1': '7 cm',
  'practice 2': [13.6 / 2],
  'practice 3': [3.7 * 2],
  'practice 4': 'The compasses are not open enough',
  'practice 5': 'The line is in the wrong place',
  'practice 6': 'Anywhere on the perpendicular bisector',
  'practice 7': [4 * 4],
  'practice 8': 'On the side of A',
  'practice 9': [6],
  'practice 10': 'Arcs from A and B, then join the crossings',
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
        const [d, e] = [long([x, y], t.a), long([x, y], t.b)];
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
  const { p } = data.practice[6].pic[1];
  for (const s of ['AC', 'CB', 'BD', 'DA'])
    assert.ok(Math.abs(long(p[s[0]], p[s[1]]) - 4) < 0.01, s);
  for (const o of data.practice[0].options)
    assert.equal(Number.parseFloat(o) > 10 / 2, o === data.practice[0].options[data.practice[0].a]);
});
