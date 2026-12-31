// The lab "Volume of any prism": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';
import { places, prism } from '../../../../tooling/labs/solid-check.mjs';

const hand = {
  'work 1': [135 / 18],
  'work 2': [7.5 * 12, 108 / 4.5],
  'practice 1': [(8 * 5) / 2, ((8 * 5) / 2) * 9],
  'practice 2': (q) => [prism({ ...q.pic[1], len: 1 }), prism(q.pic[1])],
  'practice 3': (q) => [prism(q.pic[1]), prism(q.pic[1]) * 8],
  'practice 4': [240 / 12 / 5],
  'practice 5': [(2 * 210) / 12 / 7],
  'practice 6': [40 * 200],
  'practice 8': (q) => [prism({ ...q.pic[1], len: 1 }), prism(q.pic[1])],
  'practice 9': (q) => [prism({ ...q.pic[1], len: 1 }), prism(q.pic[1])],
  // The choices in words, read and decided one by one.
  'work 3': 'A cylinder',
  'practice 7': 'P',
  'practice 10': 'It is 4 times as big',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const GOAL = [120, 90, 120];
  data.slice.forEach((t, i) => {
    assert.equal(prism({ ...t.solid, len: 1 }), t.area, t.q);
    assert.equal(places(t.area * t.want), GOAL[i], t.q);
    assert.ok(t.want <= t.solid.len);
    const right = t.ways.filter((w) => !w[1]);
    assert.equal(right.length, 1);
    assert.equal(Number(right[0][0].split('= ').pop()), t.area);
  });
  // The sides that are written on a picture are the sides of its face.
  for (const p of [
    ...data.slice.map((t) => t.solid),
    ...data.practice.filter((q) => q.pic?.[0] === 'block').map((q) => q.pic[1]),
  ]) {
    for (const m of p.marks.filter((w) => w[6] === 'green')) assert.equal(parseFloat(m[3]), p.len);
  }
});
