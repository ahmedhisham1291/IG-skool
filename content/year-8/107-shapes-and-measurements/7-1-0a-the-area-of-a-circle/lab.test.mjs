// The lab "Area of a circle" (one topic: A = πr², from the radius or the diameter).
//   node --test pilots/labs/7-1-area-of-a-circle/lab.test.mjs
// Fails when the lab breaks a lab rule or when any challenge's numbers are wrong.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { labProblems } from '../../../../tooling/labs/labs.mjs';

// The built page (node tooling/labs/kit.mjs writes it from lab.src.html and the kit).
const html = readFileSync(new URL('./lab.html', import.meta.url), 'utf8');
// The lab's numbers: the object literal given to Kit.data in its script, read without running it.
const data = new Function(`return ${/Kit\.data\((\{[\s\S]*?\})\);\n/.exec(html)[1]}`)();
const radius = (c) => c.r ?? c.d / 2;
const facts = (c) => {
  const r = radius(c);
  return [r * r, (Math.round(Math.PI * r * r * 10) / 10).toFixed(1)];
};

test('the lab follows the lab rules', () => {
  assert.deepEqual(labProblems(html), []);
  assert.ok(html.length < 300 * 1024);
  assert.match(html, /<html lang="en">/);
});

test('the areas are the video lesson and book facts', () => {
  // pilots/circle-area-rich/script.md: fountain r = 3 m, 9π, 28.3 m²; feteer 30 cm across, r = 15,
  // 225π, 706.9 cm² (Omar's 30 as radius gives 900π, four times too big); sprinkler r = 6 m, 36π,
  // 113.1 m². The book's worked example: diameter 7 m, r = 3.5, 38.5 m².
  assert.deepEqual(facts(data.steps.fountain), [9, '28.3']);
  assert.deepEqual(facts(data.steps.feteer), [225, '706.9']);
  assert.equal(data.steps.feteer.d ** 2 / radius(data.steps.feteer) ** 2, 4);
  assert.deepEqual(data.practice.map(facts), [
    [36, '113.1'],
    [12.25, '38.5'],
    [16, '50.3'],
    [25, '78.5'],
  ]);
  assert.deepEqual(data.slices, [8, 16, 32]);
});

test('every radius can be reached by the handle on its grid', () => {
  for (const c of [data.steps.fountain, data.steps.feteer, ...data.practice]) {
    const steps = radius(c) / (c.grid / 2);
    assert.ok(Number.isInteger(steps) && steps >= 1, JSON.stringify(c));
  }
});

test('the lab reports progress over all its challenges', () => {
  assert.match(html, /var TOTAL = 3 \+ DATA\.practice\.length;/);
  assert.match(html, /Kit\.progress\(doneCount\(\), TOTAL\)/);
});
