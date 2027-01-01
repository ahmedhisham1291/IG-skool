// The lab "The family of quadrilaterals": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { figures, soundFigure } from '../../../../tooling/labs/angle-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const BELOW = {
  quadrilateral: ['kite', 'trapezium', 'parallelogram'],
  parallelogram: ['rhombus', 'rectangle'],
  rhombus: ['square'],
  rectangle: ['square'],
};

const hand = {
  'work 1': [(11 - 3) / 2],
  'work 2': [90 / 5],
  'practice 1': 'Every square is a rhombus',
  'practice 2': (o) => o !== 'Trapezium',
  'practice 3': 'Square',
  'practice 4': (q) => [q.q.match(/square|rhombus|rectangle/g).length],
  'practice 5': 'Rectangle',
  'practice 6': 'Every parallelogram is a rectangle',
  'practice 7': 'Rectangle',
  'practice 8': 'The diagonals cross at 90°',
  'practice 9': 'Two pairs of parallel sides',
  'practice 10': 'A square has everything that a rectangle needs',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const [fig, at] of figures(data)) soundFigure(fig, at);
  // A fact leads one step down the tree, or nowhere.
  for (const t of data.tree) {
    let at = 'quadrilateral';
    for (const m of t.moves) {
      assert.ok(m.to === at || BELOW[at].includes(m.to), `${t.q} ${m.say}`);
      assert.ok(!(m.to in m.no) && Object.keys(m.no).length === 3, m.say);
      at = m.to;
    }
  }
  for (const t of data.always) for (const [, group] of t.items) assert.ok(t.groups[group], t.q);
});
