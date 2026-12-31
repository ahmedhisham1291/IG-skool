// The lab "Volume of a cylinder": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';
import { cylinder, inPi, places } from '../../../../tooling/labs/solid-check.mjs';

const hand = {
  'work 1': [inPi(cylinder(5, 8)), places(cylinder(5, 8))],
  'work 2': [10 / 2, inPi(cylinder(5, 4))],
  'work 3': [180 / 5, Math.sqrt(180 / 5)],
  'practice 1': (q) => [
    inPi(cylinder(q.pic[1].r, q.pic[1].h)),
    places(cylinder(q.pic[1].r, q.pic[1].h)),
  ],
  'practice 2': (q) => {
    const r = parseFloat(q.pic[1].t.d) / 2;
    assert.equal(r, q.pic[1].r);
    return [inPi(cylinder(r, q.pic[1].h)), places(cylinder(r, q.pic[1].h))];
  },
  'practice 3': [30 / 10, places(cylinder(3, 12))],
  'practice 4': [20 * 7.5],
  'practice 5': [places(500 / (Math.PI * 16))],
  'practice 6': [places(Math.sqrt(1000 / (Math.PI * 12)))],
  'practice 7': [cylinder(2, 1) / cylinder(1, 1)],
  'practice 9': [
    inPi(cylinder(5, 20) - cylinder(4, 20)),
    places(cylinder(5, 20) - cylinder(4, 20)),
  ],
  'practice 10': [inPi(cylinder(10, 50) / 2), places(cylinder(10, 50) / 2 / 1000)],
  // The choices in words, read and decided one by one.
  'practice 8': 'The big one: 4 times as much for 3 times the price',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const GOAL = [45, 4 * 12, 3 * 32];
  data.tin.forEach((t, i) => {
    const now = { r: t.r, h: t.h, [t.free]: t.want };
    assert.equal(inPi(cylinder(now.r, now.h)), GOAL[i], t.q);
    assert.ok(t.want <= t.most[t.free === 'r' ? 0 : 1] && t[t.free] < t.want);
  });
  // The better buy: volume for each dollar.
  assert.ok(cylinder(6, 10) / 6 > cylinder(3, 10) / 2);
});
