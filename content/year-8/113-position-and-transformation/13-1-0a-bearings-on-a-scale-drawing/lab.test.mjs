// The lab "Bearings on a scale drawing": every answer is worked out again here (docs/adr/0156).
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
  'work 1': [7.5 * 5, 32 / 5],
  'work 2': [200000 / 100000, (4.5 * 200000) / 100000],
  'work 3': [bearing([0, 0], [1, 0]), bearing([0, 0], [-1, -1]), bearing([0, 0], [-1, 1])],
  'practice 2': (q) => [seen(q, 'A', 'B')],
  'practice 3': (q) => [seen(q, 'A', 'B')],
  'practice 4': [26 / 4, 9.5 * 4],
  'practice 5': [(8 * 250000) / 100000],
  'practice 6': (q) => {
    assert.equal(seen(q, 'A', 'B'), 80);
    assert.equal(seen(q, 'B', 'C'), 150);
    return [80 + 70];
  },
  'practice 7': [(30 - 100 + 360) % 360],
  'practice 8': [((3.5 + 4 + 2.5) * 20000) / 100],
  // The choices in words, read and decided one by one.
  'practice 1': '072°',
  'practice 9': '80 km on 140°',
  'practice 10': 'Yes, both go north and towards each other',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.draw) {
    const [, far, unit, on, scale] = /(\d+) (km|m) on a bearing of (\d{3})°\. 1 cm is (\d+)/.exec(
      t.q,
    );
    assert.deepEqual([t.unit, t.scale, t.bearing], [unit, Number(scale), Number(on)]);
    assert.equal(t.cm, Number(far) / t.scale);
    // From north and 1 cm the buttons reach it.
    assert.equal(t.bearing % 5, 0);
    assert.ok(t.cm > 1 && t.cm <= t.most);
  }
  assert.equal(seen(data.practice[0], 'A', 'B'), 72);
  const drawn = data.practice[8];
  assert.equal(seen(drawn, 'Port', 'Ship'), 140);
  assert.equal(Math.round(distance(drawn.pic[1].places.Port, drawn.pic[1].places.Ship)), 4);
  // Two cars, 40 km apart, on 060 and 300: after the same way they are at the same place.
  const [a, b] = [walk([0, 0], 60, 40 / Math.sqrt(3)), walk([40, 0], 300, 40 / Math.sqrt(3))];
  assert.ok(distance(a, b) < 1e-9);
});
