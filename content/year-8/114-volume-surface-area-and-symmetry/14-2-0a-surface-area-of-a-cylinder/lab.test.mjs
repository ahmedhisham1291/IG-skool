// The lab "Surface area of a cylinder": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';
import { cylinder, inPi, places, skin } from '../../../../tooling/labs/solid-check.mjs';

/** The value of the tile that is right: the number after its last equals sign, or the sum itself. */
const tile = (ask) => {
  const right = ask.tiles.filter((t) => !t[1]);
  assert.equal(right.length, 1, ask.say);
  return Number(/([\d.]+)(?:π)? cm/.exec(right[0][0].split('=').pop())?.[1]);
};

const hand = {
  'work 1': [2 * 16, 8 * 10, places(skin(4, 10))],
  'work 2': [2 * 9, 6 * 5, inPi(skin(3, 5))],
  'practice 1': (q) => [inPi(skin(q.pic[1].r, q.pic[1].h)), places(skin(q.pic[1].r, q.pic[1].h))],
  'practice 2': [places(skin(2.5, 12))],
  'practice 3': [inPi(skin(20, 35)), inPi(skin(2, 3.5))],
  'practice 4': [Number(skin(3, 15).toPrecision(3))],
  'practice 5': [10 * 0.8, places(skin(4, 8, 1))],
  'practice 6': [inPi(skin(4, 20, 0) / 2), 4 * 4, places(skin(4, 20) / 2)],
  'practice 7': [Math.round(31.4 / Math.PI / 2)],
  'practice 8': [2 * (2 * 3) * 10],
  'practice 10': [places((7 * Math.PI + 1) * 11)],
  // The choices in words, read and decided one by one.
  'work 3': '2π*r*² + 2π*rh*',
  'practice 9': 'One circle is missing',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const GOAL = [
    [6, 48, 18],
    [40, 25],
    [NaN, 80],
  ];
  const NETS = [skin(3, 8), skin(5, 4, 1), skin(4, 10, 0)];
  data.ask.forEach((t, i) => {
    assert.deepEqual(t.asks.map(tile), GOAL[i], t.q);
    const { r, h, ends = 2 } = t.pic[1];
    assert.equal(skin(r, h, ends), NETS[i]);
    const total = i === 0 ? 48 + 18 : i === 1 ? 40 + 25 : 80;
    assert.equal(inPi(NETS[i]), total);
    assert.ok(t.ok.includes(`${places(NETS[i])} cm²`), t.ok);
    assert.equal(parseFloat(t.pic[1].t.w), 2 * r);
  });
  assert.equal(places(cylinder(3, 15)), 424.1);
});
