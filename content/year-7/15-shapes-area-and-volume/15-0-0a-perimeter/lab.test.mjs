// The lab "Perimeter" (one topic: the distance all the way round a shape).
//   node --test pilots/labs/15-0-perimeter/lab.test.mjs
// Fails when the lab breaks a lab rule or when any challenge's numbers are wrong.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { labProblems } from '../../../../tooling/labs/labs.mjs';

// The built page (node tooling/labs/kit.mjs writes it from lab.src.html and the kit).
const html = readFileSync(new URL('./lab.html', import.meta.url), 'utf8');
// The lab's numbers: the object literal given to Kit.data in its script, read without running it.
const data = new Function(`return ${/Kit\.data\((\{[\s\S]*?\})\);\n/.exec(html)[1]}`)();
const sides = (pts) =>
  pts.map((p, i) => {
    const q = pts[(i + 1) % pts.length];
    return Math.hypot(q[0] - p[0], q[1] - p[1]);
  });
const perimeter = (c) => sides(c.pts).reduce((s, v) => s + v, 0);

test('the lab follows the lab rules', () => {
  assert.deepEqual(labProblems(html), []);
  assert.ok(html.length < 300 * 1024);
  assert.match(html, /<html lang="en">/);
});

test('the perimeters are the video lesson facts', () => {
  // pilots/perimeter-rich/script.md: squared paper 4 + 1 + 2 + 2 + 2 + 3 = 14 cm; the pitch 50 m by
  // 30 m, 160 m; the L-shaped garden 10, 8, 6, 4 with missing 4 and 4, 36 m (Omar's 28 m adds only
  // the four labels); the goat garden 12 m by 7 m, 38 m; the 6 cm by 4 cm rectangle, 20 and 24.
  assert.deepEqual(sides(data.steps.walk.pts), [4, 1, 2, 2, 2, 3]);
  assert.equal(perimeter(data.steps.walk), 14);
  assert.equal(perimeter(data.steps.pitch), 160);
  const garden = sides(data.steps.garden.pts);
  assert.deepEqual(garden, [10, 4, 4, 4, 6, 8]);
  assert.equal(perimeter(data.steps.garden), 36);
  assert.equal(
    garden.filter((_, i) => !data.steps.garden.missing.includes(i)).reduce((s, v) => s + v, 0),
    28,
  );
  assert.deepEqual(data.practice.map(perimeter), [38, 20, 12, 42]);
  const floor = data.practice[1].pts;
  assert.equal(floor[1][0] * floor[2][1], 24);
});

test('every missing side is found from the opposite sides, and every side is whole', () => {
  for (const c of [data.steps.walk, data.steps.pitch, data.steps.garden, ...data.practice]) {
    const s = sides(c.pts);
    assert.ok(
      s.every((v) => Number.isInteger(v) && v > 0),
      JSON.stringify(c.pts),
    );
    for (const k of c.sticks ?? []) assert.equal(s[k.onto] - s[k.from], s[k.finds]);
  }
});

test('the lab reports progress over all its challenges', () => {
  assert.match(html, /var TOTAL = 3 \+ DATA\.practice\.length;/);
  assert.match(html, /Kit\.progress\(doneCount\(\), TOTAL\)/);
});
