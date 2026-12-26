// The lab "Comparing two sets of data" (one topic: numbers or proportions, and the chart that fits).
//   node --test content/year-8/115-interpreting-and-discussing-results/15-5-0a-comparing-two-sets-of-data/lab.test.mjs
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

const sum = (v) => v.reduce((a, b) => a + b, 0);

test('the classes have 20 and 40 students, and every bar fits the scale', () => {
  assert.equal(sum(data.a), 20);
  assert.equal(sum(data.b), 40);
  assert.ok(Math.max(...data.a, ...data.b) <= 20);
});

test('the percentages: 50, 30, 20 and 40, 35, 25, all in steps of 5', () => {
  assert.deepEqual(
    data.a.map((x) => (x / 20) * 100),
    data.pa,
  );
  assert.deepEqual(
    data.b.map((x) => (x * 100) / 40),
    data.pb,
  );
  assert.deepEqual(
    [data.pa, data.pb],
    [
      [50, 30, 20],
      [40, 35, 25],
    ],
  );
  for (const p of data.pb) assert.equal(p % 5, 0);
});

test('9B has more football players, 9A has the bigger share', () => {
  assert.equal(data.more, data.b[0] > data.a[0] ? 'b' : 'a');
  assert.equal(data.share, data.pa[0] > data.pb[0] ? 'a' : 'b');
  assert.notEqual(data.more, data.share);
});

test('the questions: percentages and shares are proportions, the rest are numbers', () => {
  for (const q of data.sort)
    assert.equal(q.ans, /percentage|share/.test(q.t) ? 'prop' : 'num', q.t);
  assert.equal(new Set(data.sort.map((q) => q.ans)).size, 2);
});

test('the jobs: each chart is used once, for the data it fits', () => {
  const fits = {
    poly: /grouped/,
    stem: /every single/,
    scatter: /height and the arm span/,
    time: /every month/,
    comp: /total/,
  };
  assert.deepEqual(data.jobs.map((j) => j.ans).sort(), Object.keys(fits).sort());
  for (const j of data.jobs)
    assert.deepEqual(
      Object.keys(fits).filter((k) => fits[k].test(j.t)),
      [j.ans],
    );
});

test('the lab reports progress over its six tasks', () => {
  assert.match(html, /var TASKS = \['dual', 'percent', 'number', 'share', 'sort', 'chart'\];/);
  assert.match(html, /Kit\.progress\(doneCount\(\), TOTAL\)/);
});
