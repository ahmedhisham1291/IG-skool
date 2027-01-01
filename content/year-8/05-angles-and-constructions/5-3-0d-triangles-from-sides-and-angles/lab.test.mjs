// The lab "Triangles from sides and angles": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { built, figures, oneRight, soundFigure } from '../../../../tooling/labs/angle-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 1': [180 - 55 - 68],
  'work 2': [(180 - 40) / 2],
  'practice 1': 'The side AB',
  'practice 2': [180 - 35 - 95],
  'practice 3': 'A protractor',
  'practice 4': 'The angle at A',
  'practice 5': 'The two lines never meet',
  'practice 6': [3 * 5],
  'practice 7': 'AC and BC',
  'practice 8': 'No, the size can be different',
  'practice 9': [4.5 * 2],
  'practice 10': 'The angle is not between the sides, so two triangles can fit',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const [fig, at] of figures(data)) soundFigure(fig, at);
  for (const t of data.build) {
    for (const m of t.moves) oneRight(m.tiles, t.q);
    soundFigure(built(t), t.q);
  }
  // How many angles are given, and is the one thing between the two others?
  for (const [text, group] of data.kind[0].items) {
    const angles = [...text.matchAll(/[Aa]ngle ([A-Z])/g)].map((m) => m[1]);
    const sides = [...text.matchAll(/([A-Z]{2}) =/g)].map((m) => m[1]);
    assert.equal(group, [2, 0, 1][angles.length], text);
    if (angles.length === 1)
      assert.ok(
        sides.every((s) => s.includes(angles[0])),
        text,
      );
    if (angles.length === 2)
      assert.ok(
        angles.every((a) => sides[0].includes(a)),
        text,
      );
  }
  assert.ok(100 + 85 > 180 && 50 + 60 + 70 === 180);
  // The arc of 5 cm cuts the line from A twice: it is longer than the way straight to the line, and shorter than AB.
  assert.ok(7 * Math.sin((40 * Math.PI) / 180) < 5 && 5 < 7);
});
