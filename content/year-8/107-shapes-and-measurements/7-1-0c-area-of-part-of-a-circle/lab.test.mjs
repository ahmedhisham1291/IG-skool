// The lab "The pizza offer" (area of part of a circle).
//   node --test content/year-8/107-shapes-and-measurements/7-1-0c-area-of-part-of-a-circle/lab.test.mjs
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

const near = (n) => Number(n.toFixed(1));
const half = (r) => (Math.PI * r ** 2) / 2;
const quarter = (r) => (Math.PI * r ** 2) / 4;

test('steps 1 to 3: 50π, 25π, 10.3 m, 18π and 6π + 12', () => {
  const { cut, edge, pi } = data;
  assert.deepEqual([cut.r ** 2, cut.whole / 2, cut.whole / 4], [cut.whole, cut.half, cut.quarter]);
  const arc = (Math.PI * edge.d) / 2;
  assert.deepEqual(
    [near(arc), near(arc + edge.d), near(2 * arc + edge.d)],
    [edge.only, edge.all, edge.round],
  );
  assert.deepEqual([(pi.d / 2) ** 2 / 2, pi.d / 2, pi.d], [pi.A, pi.arc, pi.all]);
});

test('practice: 150, 19.6, 157.1, the quarter is bigger', () => {
  const { est, quarter: q, slip, more } = data.practice;
  assert.equal((3 * Math.round(est.r) ** 2) / 2, est.ans);
  assert.equal(near(half(est.r)), 147.8);
  assert.deepEqual([near(quarter(q.r)), near(half(q.r))], [q.ans, q.half]);
  assert.deepEqual([near(half(slip.r)), near(Math.PI * (slip.r / 2) ** 2)], [slip.ans, slip.wrong]);
  assert.deepEqual([near(half(more.half)), near(quarter(more.quarter))], [more.a, more.b]);
  assert.ok(more.b > more.a);
});

test('the cat: every answer is a whole number of π, and never 1', () => {
  for (const r of data.cat.r) assert.ok(Number.isInteger(r ** 2 / 4) && r > 1);
});
