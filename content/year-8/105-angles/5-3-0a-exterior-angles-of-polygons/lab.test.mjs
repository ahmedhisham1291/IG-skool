// The lab "Exterior angles of polygons": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { same } from '../../../../tooling/labs/algebra-check.mjs';
import { figures, letter, soundChase, soundFigure } from '../../../../tooling/labs/angle-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

/** These angles, measured in the drawing of the question. */
const seen =
  (...names) =>
  (q) =>
    names.map((n) => letter(q.pic[1], n));
/** How many sides has the regular polygon with this exterior angle? */
const sidesOf = (outside) => 360 / outside;

const hand = {
  'work 1': [360 / 4, 360 / 5],
  'work 2': [sidesOf(40), 180 - 40],
  'work 3': [180 - 170, sidesOf(180 - 170)],
  'practice 1': seen('x', 'y'),
  'practice 2': 'Yes',
  'practice 3': [360, 360 / 8],
  'practice 4': (o) => 360 % Number.parseInt(o, 10) === 0,
  'practice 5': '169°',
  'practice 6': [(360 - 30) / 6],
  'practice 7': [360 - 90 - 120, 180 - 150, sidesOf(180 - 150)],
  'practice 8': [(360 - 60) / 2, sidesOf(180 - 150)],
  'practice 9': '[[360/*n*]]',
  'practice 10': [(360 - 56) / 8, 180 - (360 - 56) / 8],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const [fig, at] of figures(data)) soundFigure(fig, at);
  for (const t of data.round) soundChase(t);
  for (const t of data.turn) {
    const [, side, size] = /(exterior|interior) angles of (\d+)°/.exec(t.q);
    assert.equal(side === 'exterior' ? 360 / t.want : 180 - 360 / t.want, Number(size));
    assert.ok(t.want <= t.most);
  }
  assert.equal(letter(data.practice[1].pic[1], 'a'), letter(data.practice[1].pic[1], 'b'));
  data.practice[4].options.forEach((o, i) =>
    assert.equal(360 % (180 - Number.parseInt(o, 10)) !== 0, i === data.practice[4].a, o),
  );
  data.practice[8].options.forEach((o, i) =>
    assert.equal(same(o, '360 ÷ *n*'), i === data.practice[8].a, o),
  );
  assert.equal(2 + 4 + 6 + 8 + 10 + 12 + 14, 56);
});
