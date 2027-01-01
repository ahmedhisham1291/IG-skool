// The lab "Direct proportion": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

/** a goes with b: what goes with c? */
const to = (a, b, c) => (b * c) / a;

const hand = {
  'work 1': [8 / 5, (8 * 7) / 5],
  'work 2': [10 / 4, to(4, 10, 6), to(10, 4, 35)],
  'work 3': 'A straight line that starts at (0, 0)',
  'practice 1': [to(4, 26, 10)],
  'practice 2': [to(4, 300, 10), to(4, 1.2, 10)],
  'practice 3': 'Bag B',
  'practice 4': '2 → 7,  4 → 14,  6 → 21',
  'practice 5': [to(15, 18, 40)],
  'practice 6': 'No: 2 km cost 7 dollars, but 4 km cost 11',
  'practice 7': [to(8, 100, 30)],
  'practice 8': '6 pens cost 10 dollars',
  'practice 9': (q) => {
    const [x, y] = q.pic[1].map((row) => row.slice(1).map(Number));
    return [to(y[0], x[0], y[1]), to(x[0], y[0], x[2])];
  },
  'practice 10': [to(54, 12, 360)],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.ok(3.75 / 5 < 2.4 / 3);
  const { options, a } = data.practice[3];
  options.forEach((o, i) => {
    const n = o.match(/\d+/g).map(Number);
    assert.equal(n[1] / n[0] === n[3] / n[2] && n[3] / n[2] === n[5] / n[4], i === a, o);
  });
  const taxi = (km) => 3 + 2 * km;
  assert.deepEqual([taxi(2), taxi(4)], [7, 11]);
  for (const t of data.same) {
    // Two steps with the numbers on the buttons lead there.
    const from = t.from[t.swap ? 1 : 0];
    const ways = t.ops.flatMap((d) => t.ops.map((m) => (from / d) * m));
    assert.ok(ways.includes(t.want), t.q);
    assert.ok(t.q.includes(String(t.from[0])) && t.q.includes(String(t.want)), t.q);
  }
});
