// The lab "Surface area of a triangular prism": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';
import { places, triangular } from '../../../../tooling/labs/solid-check.mjs';

/** The value of the tile that is right: the number after its last equals sign, or the sum itself. */
const tile = (ask) => {
  const right = ask.tiles.filter((t) => !t[1]);
  assert.equal(right.length, 1, ask.say);
  return Number(/([\d.]+)(?:π)? cm/.exec(right[0][0].split('=').pop())?.[1]);
};

const hand = {
  'work 1': [Math.hypot(9, 12)],
  'work 2': [Math.sqrt(25 ** 2 - 7 ** 2)],
  'work 3': [
    Math.hypot(8, 15),
    (8 + 15 + Math.hypot(8, 15)) * 20,
    8 * 15,
    triangular(8, 15, 17, 15, 20),
  ],
  'practice 1': (q) => {
    const { b, h, l } = q.pic[1];
    return [Math.hypot(b, h), triangular(b, h, Math.hypot(b, h), h, l)];
  },
  'practice 2': (q) => {
    const { b, h, l } = q.pic[1];
    const s = Math.hypot(b / 2, h);
    return [s, triangular(b, s, s, h, l)];
  },
  'practice 3': [triangular(15, 20, Math.hypot(15, 20), 20, 40)],
  'practice 4': [Math.sqrt(10 ** 2 - 8 ** 2), triangular(8, 6, 10, 6, 12)],
  'practice 5': [Math.sqrt(5 ** 2 - 3 ** 2), triangular(6, 5, 5, 4, 8) - 6 * 8],
  'practice 7': [places(Math.hypot(4, 6)), places(triangular(4, 6, Math.hypot(4, 6), 6, 10))],
  'practice 8': [3 * 6 * 10],
  'practice 9': [(480 - 6 * 8) / (6 + 8 + 10)],
  'practice 10': [Math.hypot(4, 3), triangular(4, 3, 5, 3, 2) - 4 * 2],
  // The choices in words, read and decided one by one.
  'practice 6': '13 cm, because √(25 + 144) = 13',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const GOAL = [
    [Math.hypot(8, 6), 240, 48],
    [Math.sqrt(13 ** 2 - 5 ** 2), 240, 60],
    [Math.sqrt(10 ** 2 - 8 ** 2), 324, 96],
  ];
  const SOLID = [
    triangular(8, 6, 10, 6, 10),
    triangular(5, 12, 13, 12, 8),
    triangular(16, 10, 10, 6, 9),
  ];
  data.ask.forEach((t, i) => {
    assert.deepEqual(t.asks.map(tile), GOAL[i], t.q);
    assert.equal(GOAL[i][1] + GOAL[i][2], SOLID[i]);
    assert.ok(t.ok.includes(`= ${SOLID[i]} cm²`), t.ok);
  });
});
