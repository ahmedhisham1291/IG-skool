// The lab "Wrap the present" (surface area of a triangular prism).
//   node --test content/year-8/15-distance-area-and-volume/15-4-0a-surface-area-of-a-triangular-prism/lab.test.mjs
// Fails when the lab breaks a lab rule or when any answer the lab accepts is wrong.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { labProblems } from '../../../../tooling/labs/labs.mjs';

const html = readFileSync(new URL('./lab.html', import.meta.url), 'utf8');
const data = new Function(`return ${/Kit\.data\((\{[\s\S]*?\})\);\n/.exec(html)[1]}`)();

test('the lab follows the lab rules', () => {
  assert.deepEqual(labProblems(html), []);
  assert.ok(html.length < 300 * 1024);
});

test('the lab reports progress over its seven tasks', () => {
  assert.match(html, /var TOTAL = STEPS\.length \+ 4;/);
  assert.match(html, /Kit\.progress\(Object\.keys\(S\.done\)\.length, TOTAL\)/);
});

/** The surface area of a prism, l long, whose end has sides p, q, r and is half of b by h. */
const surface = (p, q, r, b, h, l) => 2 * 0.5 * b * h + (p + q + r) * l;

test('step 2: 108, 90, 48, together 384', () => {
  const { b, h, s, l, A, B, D, total } = data.box;
  assert.equal(Math.hypot(b / 2, h), s);
  assert.deepEqual([b * l, s * l, 0.5 * b * h], [A, B, D]);
  assert.equal(surface(b, s, s, b, h, l), total);
});

test('step 3: a right-angled end, 540', () => {
  const { a, b, c, l, A, B, C, D, total } = data.right;
  assert.equal(Math.hypot(a, b), c);
  assert.deepEqual([b * l, a * l, c * l, 0.5 * a * b], [A, B, C, D]);
  assert.equal(surface(a, b, c, a, b, l), total);
});

test('practice: 280 and not 196, the cube needs more, 228', () => {
  const { missing, cube, iso } = data.practice;
  const m = surface(missing.a, missing.b, missing.c, missing.a, missing.b, missing.l);
  assert.equal(m, missing.total);
  assert.equal(m - 0.5 * missing.a * missing.b, missing.wrong);
  assert.equal(6 * cube.edge ** 2, cube.cube);
  assert.equal(surface(cube.a, cube.b, cube.c, cube.a, cube.b, cube.l), cube.prism);
  assert.ok(cube.cube > cube.prism);
  assert.equal(Math.hypot(iso.b / 2, iso.h), iso.s);
  assert.equal(surface(iso.b, iso.s, iso.s, iso.b, iso.h, iso.l), iso.total);
});

test('the party: right-angled ends with whole areas', () => {
  for (const [a, b, c] of data.party.sides) {
    assert.equal(Math.hypot(a, b), c);
    assert.ok(Number.isInteger(0.5 * a * b));
  }
});
