// The lab "Parts of a circle and pi": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { figures, soundFigure } from '../../../../tooling/labs/angle-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const across = (q) => 2 * q.pic[1].r;

const hand = {
  'work 1': [2 * 6.5, 37 / 2],
  'work 2': [109.9 / 35],
  'practice 1': 'Chord',
  'practice 2': (q) => [across(q)],
  'practice 3': (q) => [across(q) / 2],
  'practice 4': 'The diameter',
  'practice 5': 'How many diameters fit round a circle',
  'practice 6': 'It stays the same',
  'practice 7': '22 m',
  'practice 8': (o) => /^(Every diameter|All radii)/.test(o),
  'practice 9': 'It has three equal sides',
  'practice 10': [5 + 3],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const [fig, at] of figures(data)) soundFigure(fig, at);
  const names = { radius: 'Radius', chord: 'Chord', arc: 'Arc', diameter: 'Diameter' };
  names.circumference = 'Circumference';
  for (const { pic, tiles } of data.names[0].asks)
    assert.deepEqual(
      tiles.filter((t) => !t[1]).map((t) => t[0]),
      [names[pic[1].show]],
    );
  assert.equal(Math.round(Math.PI * 7), 22);
});
