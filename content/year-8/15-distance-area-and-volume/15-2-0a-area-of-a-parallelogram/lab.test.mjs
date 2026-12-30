// The lab "Area of a parallelogram" (one topic: base times perpendicular height, and why).
//   node --test content/year-8/15-distance-area-and-volume/15-2-0a-area-of-a-parallelogram/lab.test.mjs
// Fails when the lab breaks a lab rule or when any number of a step or a question is wrong.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { labProblems } from '../../../../tooling/labs/labs.mjs';

const html = readFileSync(new URL('./lab.html', import.meta.url), 'utf8');
const data = new Function(`return ${/Kit\.data\((\{[\s\S]*?\})\);\n/.exec(html)[1]}`)();
const q = Object.fromEntries(data.practice.map((p) => [p.id, p]));

/** The area measured from the corners, not from the formula. */
function measured(b, h, k) {
  const p = [
    [0, 0],
    [b, 0],
    [b + k, h],
    [k, h],
  ];
  const twice = p.reduce((sum, [x, y], i) => {
    const [u, v] = p[(i + 1) % 4];
    return sum + x * v - u * y;
  }, 0);
  return Math.abs(twice) / 2;
}

test('the lab follows the lab rules', () => {
  assert.deepEqual(labProblems(html), []);
  assert.match(html, /<html lang="en">/);
});

test('step 1: every shape can be cut by one upright line and fits the grid of 10 by 7', () => {
  assert.deepEqual(
    data.slide.map((s) => measured(s.b, s.h, s.k)),
    [15, 12, 20],
  );
  for (const s of data.slide) {
    assert.ok(s.k <= s.b, 'the cut stays inside the shape');
    assert.ok(1 + s.b + s.k <= 10 && s.h <= 6);
  }
});

test('step 2: the target area has two different shapes within reach', () => {
  const { target } = data.lean;
  const ways = [];
  for (let b = 2; b <= 6; b += 1)
    for (let h = 1; h <= 5; h += 1) if (measured(b, h, 1) === target) ways.push([b, h]);
  assert.deepEqual(ways, [
    [4, 5],
    [5, 4],
  ]);
  assert.notEqual(measured(data.lean.b, data.lean.h, data.lean.k), target);
});

test('step 3: 20 mm is 2 cm, and the area is 10 square centimetres', () => {
  const { b, h, k, mm } = data.units;
  assert.equal(mm / 10, h);
  assert.equal(measured(b, h, k), 10);
  assert.equal(b * 10 * mm, 10 * 100, 'the same area in square millimetres');
});

test('step 4: every missing base is a whole number the handle reaches, and not the start', () => {
  assert.deepEqual(
    data.base.map((c) => c.area / c.h),
    [6, 7, 6],
  );
  for (const c of data.base) {
    assert.equal(measured(c.area / c.h, c.h, c.k), c.area);
    assert.ok(c.area / c.h > 2 && c.area / c.h <= 8);
  }
});

test('practice: the eight answers', () => {
  assert.equal(data.practice.length, 8);
  assert.equal(q.part.raw / 100, q.part.h);
  assert.equal(Math.round(measured(q.part.b, q.part.h, q.part.k) * 1000) / 1000, 0.1);
  assert.equal((q.land.raw / 5) * 8, q.land.h);
  assert.equal(measured(q.land.b, q.land.h, q.land.k), 2400);
  assert.equal(measured(q.grid.b, q.grid.h, q.grid.k), 18);
  assert.equal(measured(q.slope.b, q.slope.h, q.slope.k), 36);
  assert.equal(Math.hypot(q.slope.h, q.slope.k), q.slope.s);
  assert.equal(measured(q.tall.b, q.tall.h, q.tall.k), 28);
  assert.equal(q.mistake.mm / 10, q.mistake.h);
  assert.equal(measured(q.mistake.b, q.mistake.h, q.mistake.k), 13.5);
  assert.equal(q.mistake.b * q.mistake.mm, 135, 'the wrong sum in the question');
  assert.equal(q.base.area / q.base.h, 7);
  assert.equal(q.both.mm / 10, q.both.h);
  assert.equal(q.both.area / q.both.h, 9);
});
