// The lab "Perimeter of part of a circle": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, sum } from '../../../../tooling/labs/plain-check.mjs';

const PI = 3.14;
const round = (x, places = 6) => Math.round(x * 10 ** places) / 10 ** places;
/** Arc and straight edges of a part of a circle: [the number before π, the straight edges]. */
const edges = ({ r, part }) => [2 * r * part, 2 * r];
const decimal = (q) => round(edges(q.pic[1])[0] * PI + edges(q.pic[1])[1]);

const hand = {
  'work 1': (q) => [round(edges(q.pic[1])[0] * PI), decimal(q)],
  'work 2': (q) => [round(edges(q.pic[1])[0] * PI), decimal(q)],
  'practice 1': (q) => edges(q.pic[1]),
  'practice 2': (q) => edges(q.pic[1]),
  'practice 3': (q) => [decimal(q)],
  'practice 4': 'The second radius',
  'practice 5': (q) => [decimal(q)],
  'practice 6': [14 + 14, 14],
  'practice 7': [2 * 10],
  'practice 8': [7 * 2, 7, 7 * 2],
  'practice 9': 'Together they have a longer perimeter than the circle',
  'practice 10': (q) => edges(q.pic[1]),
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.edge) {
    const on = t.edges.filter((e) => e[3] === 'on').map((e) => e[2]);
    const [arc, straight] = edges(t);
    assert.ok(on.includes(`${arc}π`), t.q);
    assert.equal(sum(on.filter((x) => !x.includes('π')).map(Number)), straight, t.q);
    assert.equal(t.total, `${arc}π + ${straight} cm`);
  }
});
