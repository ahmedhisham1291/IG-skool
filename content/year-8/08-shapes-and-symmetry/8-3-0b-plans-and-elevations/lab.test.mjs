// The lab "Plans and elevations": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, sum } from '../../../../tooling/labs/plain-check.mjs';

/** Squares in the three views of a building of cubes. */
const plan = (map) => map.flat().filter(Boolean).length;
const front = (map) => sum(map[0].map((_, c) => Math.max(...map.map((r) => r[c]))));
const side = (map) => sum(map.map((r) => Math.max(...r)));
const box = (q) => q.pic[1];

const hand = {
  'work 3': 'One is the mirror picture of the other',
  'work 1': (q) => [box(q).h, box(q).w],
  'work 2': (q) => [plan(q.pic[1]), sum(q.pic[1].flat())],
  'practice 1': (q) => [box(q).w, box(q).h],
  'practice 2': 'A cylinder',
  'practice 3': 'A cone',
  'practice 4': (q) => [front(q.pic[1])],
  'practice 5': (q) => [plan(q.pic[1])],
  'practice 6': 'Some go up, the others slant in two directions',
  'practice 7': (q) => [sum(q.pic[1].flat())],
  'practice 8': 'A hexagon',
  'practice 9': (q) => [box(q).l * box(q).w],
  'practice 10': '6 cm',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.view) assert.ok(['plan', 'front', 'side'].includes(t.view), t.q);
  for (const t of data.ask)
    for (const a of t.asks) assert.equal(a.tiles.filter((x) => !x[1]).length, 1, a.say);
  // Only one building has the three views of question 7.
  const want = data.practice[6].pic[1];
  const tops = (m) => [
    m.flat().map(Boolean),
    m[0].map((_, c) => Math.max(m[0][c], m[1][c])),
    m.map((r) => Math.max(...r)),
  ];
  let same = 0;
  for (let i = 0; i < 81; i += 1) {
    const [a, b, c, d] = [i % 3, Math.floor(i / 3) % 3, Math.floor(i / 9) % 3, Math.floor(i / 27)];
    const m = [
      [a, b],
      [c, d],
    ];
    if (JSON.stringify(tops(m)) === JSON.stringify(tops(want))) same += 1;
  }
  assert.equal(same, 1);
  assert.equal(side(want), 3);
});
