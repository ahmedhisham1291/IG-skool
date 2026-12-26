// The lab "Statistics for grouped data" (one topic: modal class, median class, estimates of the range and the mean).
//   node --test content/year-8/115-interpreting-and-discussing-results/15-4-0a-statistics-for-grouped-data/lab.test.mjs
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
const mids = data.classes.map(([a, b]) => (a + b) / 2);
const total = (f) => sum(f.map((x, i) => x * mids[i]));
/** The class number of every student, in order. */
const queue = (f) => f.flatMap((x, i) => Array(x).fill(i));

test('the modal class is 10 to 20, with one greatest frequency', () => {
  const most = Math.max(...data.m);
  assert.equal(data.m.filter((x) => x === most).length, 1);
  assert.equal(data.m.indexOf(most), data.modal);
  assert.deepEqual(data.classes[data.modal], [10, 20]);
});

test('the median is the 13th of 25 students, in the class 20 to 30', () => {
  assert.equal(sum(data.m), 25);
  assert.equal((25 + 1) / 2, data.middle);
  assert.ok(data.middles.includes(13));
  assert.equal(queue(data.m)[12], data.medianClass);
  assert.deepEqual(data.classes[data.medianClass], [20, 30]);
  assert.notEqual(data.medianClass, data.modal);
});

test('the range is estimated as 40 − 0 = 40', () => {
  assert.equal(data.classes.at(-1)[1] - data.classes[0][0], 40);
  assert.equal(data.range, 40);
  assert.equal(data.ranges.filter((r) => r === 40).length, 1);
});

test('the means: 525 ÷ 25 = 21 and 625 ÷ 25 = 25', () => {
  assert.deepEqual(mids, [5, 15, 25, 35]);
  assert.deepEqual(
    data.m.map((x, i) => x * mids[i]),
    [20, 120, 175, 210],
  );
  assert.equal(total(data.m), 525);
  assert.equal(total(data.n), 625);
  assert.deepEqual(data.totals, { m: 525, n: 625 });
  assert.equal(sum(data.n), 25);
  assert.deepEqual(data.means, { m: 525 / 25, n: 625 / 25 });
  assert.ok(data.divisors.includes(25) && data.divisors.includes(data.classes.length));
});

test('the hidden values: the exact mean can be 16 or 25, and 21 is between', () => {
  const at = (s) => sum(data.m.map((x, i) => x * (data.classes[i][0] + s))) / 25;
  assert.equal(at(0), 16);
  assert.equal(at(5), 21);
  assert.equal(at(9), 25);
});

test('the lab reports progress over its seven tasks', () => {
  assert.match(
    html,
    /var TASKS = \['modal', 'median', 'range', 'mid', 'mean', 'why', 'compare'\];/,
  );
  assert.match(html, /Kit\.progress\(doneCount\(\), TOTAL\)/);
});
