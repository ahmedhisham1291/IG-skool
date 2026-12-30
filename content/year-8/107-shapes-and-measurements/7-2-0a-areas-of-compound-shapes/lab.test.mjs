// The lab "Areas of compound shapes": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, readLab, sum } from '../../../../tooling/labs/plain-check.mjs';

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
const { data: lab } = readLab(new URL('./lab.html', import.meta.url));

const hand = {
  'missing 1': [9 - 4, 8 - 3],
  'missing 2': () => [dp(drawn(lab.missing[0].pic[1]), 6)],
  'practice 1': (q) => [drawn(q.pic[1])],
  'practice 2': (q) => [drawn(q.pic[1])],
  'practice 3': (q) => [dp(drawn(q.pic[1]))],
  'practice 5': [6 * 6 + (3 * 3 ** 2) / 2],
  'practice 6': (q) => [dp(drawn(q.pic[1]), 0)],
  'practice 7': (q) => [sf(drawn(q.pic[1]))],
  'practice 8': [dp(2 * 80 + 2 * PI * 35, 0)],
  'practice 9': [dp(80 * 2 * (40 - 35) + PI * (40 ** 2 - 35 ** 2), 0)],
  'practice 10': [(2 * (12 ** 2 - 82 - 5 * 4 - 6 * 3)) / 8],
  // The choices in words, read and decided one by one.
  'practice 4': '7 cm is the diameter, not the radius',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.equal(dp(drawn(data.practice[3].pic[1])), 108.5);
  assert.equal(dp(70 + PI * 49, 0), 224);
  assert.equal(dp(drawn(data.practice[4].pic[1]), 2), 46.85);
  for (const t of data.signs) {
    const total = sum(t.parts.map((p) => (p[3] === '+' ? p[2] : -p[2])));
    assert.ok(Math.abs(total - drawn(t.pic)) < 1e-5, t.q);
    assert.ok(t.ok.includes(`${dp(total)} cm²`), t.ok);
    for (const p of t.parts) assert.ok(p[1].endsWith(`= ${dp(p[2])}`), p[1]);
  }
});
