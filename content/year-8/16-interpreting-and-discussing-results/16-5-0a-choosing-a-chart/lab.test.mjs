// The lab "Choosing a chart: comparing and sharing" (one set of votes, four charts).
//   node --test content/year-8/16-interpreting-and-discussing-results/16-5-0a-choosing-a-chart/lab.test.mjs
// Fails when the lab breaks a lab rule or when any answer the lab accepts is wrong.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { labProblems } from '../../../../tooling/labs/labs.mjs';

const html = readFileSync(new URL('./lab.html', import.meta.url), 'utf8');
const data = new Function(`return ${/Kit\.data\((\{[\s\S]*?\})\);\n/.exec(html)[1]}`)();
const sum = (l) => l.reduce((p, q) => p + q, 0);
const totals = data.a.map((v, i) => v + data.b[i]);

test('the lab follows the lab rules', () => {
  assert.deepEqual(labProblems(html), []);
  assert.ok(html.length < 300 * 1024);
});

test('step 1: the totals are 8, 4, 14 and 10, and only pizza is the tallest', () => {
  assert.deepEqual(totals, [8, 4, 14, 10]);
  assert.equal(data.snacks[totals.indexOf(Math.max(...totals))], 'Pizza');
  assert.equal(totals.filter((v) => v === 14).length, 1);
  assert.ok(Math.max(...totals) <= data.max);
});

test('step 2: 8B likes ice cream more, 8 votes against 2', () => {
  const i = data.snacks.indexOf('Ice cream');
  assert.deepEqual([data.a[i], data.b[i]], [2, 8]);
});

test('step 4: one vote is 10 degrees, and the four slices fill the circle', () => {
  assert.equal(360 / sum(totals), data.degrees);
  const slices = totals.map((v) => v * data.degrees);
  assert.deepEqual(slices, [80, 40, 140, 100]);
  assert.equal(sum(slices), 360);
  assert.match(html, /80° \+ 40° \+ 140° \+ 100° = 360°/);
});

test('practice: the four tools, the gold part and the real reason', () => {
  assert.deepEqual(
    data.practice.tools.map((q) => q.ans),
    ['pie', 'bar', 'compound', 'dual'],
  );
  assert.equal(data.practice.read.top - data.practice.read.low, data.practice.read.ans);
  assert.equal(data.practice.reasons, 1);
  assert.match(html, /'because it looks nice',\s+'because it shows the parts of one whole',/);
});

test('the lab reports progress over its eight tasks', () => {
  assert.match(html, /var TOTAL = STEPS\.length \+ 4;/);
  assert.match(html, /Kit\.progress\(Object\.keys\(S\.done\)\.length, TOTAL\)/);
});
