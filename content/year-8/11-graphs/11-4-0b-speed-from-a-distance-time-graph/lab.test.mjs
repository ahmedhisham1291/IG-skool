// The lab "Speed from a distance-time graph": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';
import { gradient, pieces, read } from '../../../../tooling/labs/graph-check.mjs';

/** The first line that is drawn in the picture of a question. */
const drawn = (q, i = 0) => q.pic[1].lines[i];

const hand = {
  'work 1': [240 / 3],
  'work 2': [45 / 60, 9 / (45 / 60)],
  'work 3': (q) => {
    const [hours, km] = drawn(q).pts.at(-1);
    return [km, hours, km / hours];
  },
  'practice 1': (q) => [pieces(drawn(q))[0][2]],
  'practice 2': (q) => pieces(drawn(q)).map((p) => p[2]),
  'practice 4': [18 * (60 / 20)],
  'practice 5': [24 / 1.5],
  'practice 6': [120 / 15],
  'practice 7': [70 * 2.5],
  'practice 8': [90 / 60],
  'practice 9': [10 * (60 / 40), 10 * (60 / 40) - 14],
  // The choices in words, read and decided one by one.
  'practice 3': 'B, because its line is steeper',
  'practice 10': 'The speed is 30 km/h, on the way back',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.climb) {
    const right = t.tiles.filter((x) => !x[1]);
    assert.equal(right.length, 1);
    const speed = Math.abs(gradient(t.a, t.b)) * (t.xu === 'minutes' ? 60 : 1);
    assert.equal(Number(/([\d.]+) km\/h/.exec(right[0][0])[1]), speed, t.q);
  }
  const cars = data.practice[2];
  assert.ok(pieces(drawn(cars, 1))[0][2] > pieces(drawn(cars))[0][2]);
  assert.ok(read(drawn(cars), 4) > read(drawn(cars, 1), 4));
});
