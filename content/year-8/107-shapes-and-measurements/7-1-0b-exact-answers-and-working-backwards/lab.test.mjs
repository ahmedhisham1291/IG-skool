// The lab "The rope and the paint" (exact answers and working backwards).
//   node --test content/year-8/107-shapes-and-measurements/7-1-0b-exact-answers-and-working-backwards/lab.test.mjs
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

const cut = (n) => Math.floor(n * 1000) / 1000;
const near = (n) => Number(n.toFixed(1));

test('step 1: 2.5 m is the longest rope for 20 m²', () => {
  const { area, r, uses, over, digits } = data.rope;
  assert.equal(cut(Math.sqrt(area / Math.PI)), digits);
  assert.equal(near(digits), r);
  assert.equal(near(Math.PI * r ** 2), uses);
  assert.equal(near(Math.PI * (r + 0.1) ** 2), over);
  assert.ok(uses < area && over > area);
});

test('step 2: every key shows the right digits', () => {
  const [a, b, c] = data.keys;
  assert.deepEqual(a.shows, [a.from / Math.PI, Math.sqrt(a.from / Math.PI)].map(cut));
  assert.deepEqual(b.shows, [b.from / Math.PI, b.from / Math.PI / 2].map(cut));
  const r = Math.sqrt(c.from / Math.PI);
  assert.deepEqual(c.shows, [r * r, r, 2 * r, 2 * r * Math.PI].map(cut));
});

test('step 3 and practice', () => {
  const { d, r, A, r2, C2, A2 } = data.exact;
  assert.deepEqual([d / 2, (d / 2) ** 2, 2 * r2, r2 ** 2], [r, A, C2, A2]);
  const { rug, pi, bed, more } = data.practice;
  assert.equal(near(Math.sqrt(rug.A / Math.PI)), rug.r);
  assert.equal(pi.r ** 2, pi.A);
  assert.equal(near((bed.C / Math.PI / 2) ** 2 * Math.PI), bed.A);
  assert.equal(near((bed.C / Math.PI) ** 2 * Math.PI), bed.wrong);
  assert.equal(near(more.k * Math.PI), more.value);
  assert.ok(more.value > more.area);
});

test('the wet paint: a wrong 7 in the browser test is never right', () => {
  for (const r of data.wet.r) assert.ok(![r, 2 * r, r * r].includes(7));
});
