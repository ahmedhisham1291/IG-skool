// The lab "Shaded areas in terms of π": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const dp = (v, n = 1) => Number(v.toFixed(n));
const sf = (v, n = 3) => Number(v.toPrecision(n));
const { PI } = Math;
/** The coloured area of a drawing, measured from its own pieces: a white piece is a hole. */
const drawn = ({ pieces }) =>
  pieces.reduce((sum, p) => {
    const size =
      p[0] === 'arc'
        ? (PI * p[3] ** 2 * (p[5] - p[4])) / 360
        : Math.abs(
            p[1].reduce((t, [x, y], i) => {
              const [u, v] = p[1][(i + 1) % p[1].length];
              return t + x * v - u * y;
            }, 0),
          ) / 2;
    return sum + (p.at(-1) === 'white' ? -size : size);
  }, 0);
/** a − bπ with the biggest common factor taken out: only b itself leaves a bare π. */
const taken = (a, b) => {
  assert.equal(a % b, 0);
  return [b, a / b];
};

const hand = {
  'factor 1': [10 * 10, 5 * 5],
  'factor 2': () => taken(100, 25),
  'practice 1': () => taken((2 * 6) ** 2, 6 ** 2),
  'practice 2': () => taken(72, 9),
  'practice 4': [16 / 2, 16 / (16 / 2)],
  'practice 5': [6 ** 2 - 4 ** 2],
  'practice 6': (q) => [dp(drawn(q.pic[1]))],
  'practice 8': [2 * Math.sqrt(49)],
  'practice 9': () => taken(10 ** 2, 5 ** 2),
  // The choices in words, read and decided one by one.
  'practice 3': '*r*^{2}(4 − π)',
  'practice 7': 'B',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  // What is written is what is drawn.
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} ${b}`);
  near(drawn(data.factor[0].pic[1]), 25 * (4 - PI));
  near(drawn(data.practice[3].pic[1]), 8 * (PI - 2));
  near(drawn(data.practice[4].pic[1]), 20 * PI);
  near(drawn(data.practice[8].pic[1]), 25 * (4 - PI));
  const { pieces } = data.practice[6].pic[1];
  assert.equal(dp(drawn({ pieces: pieces.slice(0, 2) })), 13.7);
  assert.equal(dp(drawn({ pieces: pieces.slice(2) })), 18.3);
  assert.equal(Math.hypot(6, 8), 10);
  for (const t of data.tries) assert.ok(t.ok.includes(`(${4 * t.long} − π)`));
});
