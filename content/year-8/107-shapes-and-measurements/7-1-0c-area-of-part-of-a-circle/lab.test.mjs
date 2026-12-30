// The lab "Area of part of a circle": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, sum } from '../../../../tooling/labs/plain-check.mjs';

const dp = (v, n = 1) => Number(v.toFixed(n));
const sf = (v, n = 3) => Number(v.toPrecision(n));
const { PI, sqrt } = Math;
const area = (r) => PI * r * r;
const round = (r) => 2 * PI * r;
const part = (p) => dp(area(p.r) * p.part);
/** The round edge and two radii (in a semicircle they make the diameter). */
const edge = (p) => dp(round(p.r) * p.part + 2 * p.r);

const hand = {
  'area 1': (q) => [dp(area(q.pic[1].r)), dp(area(q.pic[1].r) / 2)],
  'area 2': (q) => [part(q.pic[1])],
  'area 3': (q) => [part(q.pic[1])],
  'practice 1': (q) => [part(q.pic[1]), edge(q.pic[1])],
  'practice 2': (q) => [edge(q.pic[1])],
  'practice 3': (q) => [edge(q.pic[1])],
  'practice 5': (q) => [part(q.pic[1])],
  'practice 8': [dp(sqrt((2 * 50) / PI))],
  // The choices in words, read and decided one by one.
  'practice 4': '5π + 10',
  'practice 6': 'The semicircle',
  'practice 7': 'The semicircle',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.ok(area(5) / 2 > area(7) / 4);
  assert.equal(edge({ r: 8, part: 0.5 }), 41.1);
  assert.equal(edge({ r: 6, part: 0.75 }), 40.3);
  for (const t of data.edge) {
    // The edges that count add up to the total that is said, with π and without.
    const on = t.edges.filter((e) => e[3] === 'on').map((e) => e[2]);
    const pi = sum(on.filter((e) => e.endsWith('π')).map((e) => parseFloat(e)));
    const plain = sum(on.filter((e) => !e.endsWith('π')).map(Number));
    assert.equal(t.total, `${pi}π + ${plain} cm`);
    assert.equal(pi, 2 * t.r * t.part);
    assert.equal(plain, 2 * t.r);
    assert.ok(t.ok.includes(`${edge(t)} cm`), t.ok);
  }
});
