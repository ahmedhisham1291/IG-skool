// The lab "The return journey": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';
import { bearing, distance, walk } from '../../../../tooling/labs/plane-check.mjs';

/** The drawing has the bearing that its text says: places [x, y] in the picture. */
const seen = (q, from, to) => {
  const { places } = q.pic[1];
  return Math.round(bearing(places[from], places[to]));
};

const hand = {
  'work 1': (q) => {
    assert.equal(seen(q, 'Start', 'End'), 70);
    return [seen(q, 'End', 'Start')];
  },
  'work 2': [7.4 * 20],
  'work 3': (q) => [distance(q.pic[1].places.Start, q.pic[1].places.End)],
  'practice 1': [310 - 180],
  'practice 2': (q) => [seen(q, 'End', 'Home')],
  'practice 3': [10.6 * 20, 240 + 120 + 10.6 * 20],
  'practice 4': [12 + 9 - Math.hypot(12, 9)],
  'practice 5': [bearing([5, 5], [0, 0])],
  'practice 6': [distance([3, 0], [0, 0]), bearing([3, 0], [0, 0])],
  'practice 10': [85, 118 + 180],
  // The choices in words, read and decided one by one.
  'practice 7': 'At the end of the journey',
  'practice 8': 'Under 180: *b* + 180. Else: *b* − 180',
  'practice 9': '13 km, south-east',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.home) {
    const end = t.legs.reduce((p, [on, cm]) => walk(p, on, cm), t.from);
    assert.ok(Math.abs(bearing(end, t.from) - t.home[0]) < 0.2, t.q);
    assert.ok(Math.abs(distance(end, t.from) - t.home[1]) < 0.02, t.q);
    assert.equal(t.home[0] % 10, 0);
  }
  // The rule of practice 8, tried with every bearing.
  for (let b = 0; b < 360; b += 1) {
    const back = Math.round(bearing(walk([0, 0], b, 5), [0, 0])) % 360;
    assert.equal(b < 180 ? b + 180 : b - 180, back);
  }
  assert.equal(distance([-5, 12], [0, 0]), 13);
  const home = bearing([-5, 12], [0, 0]);
  assert.ok(home > 90 && home < 180, 'south-east');
});
