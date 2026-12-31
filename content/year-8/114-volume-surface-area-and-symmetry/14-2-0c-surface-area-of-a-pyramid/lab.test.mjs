// The lab "Surface area of a pyramid": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';
import { places, skin, squarePyramid } from '../../../../tooling/labs/solid-check.mjs';

/** The value of the tile that is right: the number after its last equals sign, or the sum itself. */
const tile = (ask) => {
  const right = ask.tiles.filter((t) => !t[1]);
  assert.equal(right.length, 1, ask.say);
  return Number(/([\d.]+)(?:π)? cm/.exec(right[0][0].split('=').pop())?.[1]);
};

const hand = {
  'work 1': [8 * 8, 4 * ((8 * 5) / 2), squarePyramid(8, 5)],
  'work 2': [Math.hypot(12, 9), squarePyramid(18, 15)],
  'work 3': [places((12 * 10.4) / 2), places(4 * ((12 * 10.4) / 2))],
  'practice 1': (q) => [squarePyramid(q.pic[1].b, q.pic[1].h)],
  'practice 2': (q) => [places(2 * q.pic[1].b * q.pic[1].h)],
  'practice 3': (q) => {
    const face = Math.hypot(q.pic[1].b / 2, q.pic[1].v);
    assert.equal(q.pic[1].h, face);
    return [face, squarePyramid(q.pic[1].b, face)];
  },
  'practice 4': [Math.sqrt(13 ** 2 - 5 ** 2), squarePyramid(10, 12)],
  'practice 5': [squarePyramid(8, 10), places(skin(3, 9))],
  'practice 6': [(105 - 25) / (2 * 5)],
  'practice 7': [100 / 4],
  'practice 8': [Math.hypot(8, 6), squarePyramid(12, 10) - 12 * 12],
  'practice 9': (q) => [q.pic[1].n, 43 + (q.pic[1].n * 5 * 8) / 2],
  // The choices in words, read and decided one by one.
  'practice 10': '4 cm is the height of the pyramid, not of a face',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const GOAL = [
    [Math.hypot(12, 5), 260, 100],
    [Math.sqrt(5 ** 2 - 3 ** 2), squarePyramid(6, 4)],
    [NaN, places(2 * 8 * 6.9)],
  ];
  data.ask.forEach((t, i) => assert.deepEqual(t.asks.map(tile), GOAL[i], t.q));
  assert.equal(260 + 100, squarePyramid(10, 13));
  // A tetrahedron has 4 faces.
  assert.equal(data.ask[2].asks[0].tiles.find((x) => !x[1])[0], '4');
  // The student's pyramid: the faces are 5 cm high.
  assert.equal(squarePyramid(6, Math.hypot(4, 3)), 96);
});
