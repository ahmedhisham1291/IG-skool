// The lab "Using statistics: the mean and the range" (level towers, add up and divide, the range).
//   node --test content/year-8/16-interpreting-and-discussing-results/16-6-0a-comparing-with-averages-and-range/lab.test.mjs
// Fails when the lab breaks a lab rule or when any answer the lab accepts is wrong.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { labProblems } from '../../../../tooling/labs/labs.mjs';

const html = readFileSync(new URL('./lab.html', import.meta.url), 'utf8');
const data = new Function(`return ${/Kit\.data\((\{[\s\S]*?\})\);\n/.exec(html)[1]}`)();
const total = (v) => v.reduce((s, x) => s + x, 0);
const mean = (v) => total(v) / v.length;
const range = (v) => Math.max(...v) - Math.min(...v);

test('the lab follows the lab rules', () => {
  assert.deepEqual(labProblems(html), []);
  assert.ok(html.length < 300 * 1024);
});

test('step 1: the towers can be made level, at 5', () => {
  assert.equal(mean(data.level.start), data.level.mean);
});

test('step 2: 36 points in six games, one of them zero, mean 6', () => {
  const { v, total: sum, mean: m } = data.share;
  assert.deepEqual([total(v), v.length, mean(v)], [sum, 6, m]);
  assert.equal(v.filter((x) => x === 0).length, 1);
});

test('step 3: the second game is the highest, the fifth the lowest, range 4', () => {
  const v = data.range.hadeer;
  assert.deepEqual([v.indexOf(Math.max(...v)), v.indexOf(Math.min(...v))], [1, 4]);
  assert.equal(range(v), data.range.own);
  assert.ok(data.range.other > data.range.own);
});

test('practice: B is better on average, range 13, equal means, the higher mean', () => {
  const { totals, hot, same, words } = data.practice;
  assert.ok(totals.a[0] > totals.b[0]);
  assert.deepEqual(
    [totals.a[0] / totals.a[1], totals.b[0] / totals.b[1]],
    [totals.meanA, totals.meanB],
  );
  assert.ok(totals.meanB > totals.meanA);
  assert.equal(range(hot.v), hot.ans);
  assert.deepEqual([mean(same.a), mean(same.b)], [same.mean, same.mean]);
  assert.deepEqual([range(same.a), range(same.b)], same.ranges);
  assert.ok(words.means[0] > words.means[1] && words.ranges[0] > words.ranges[1]);
});

test('the lab reports progress over its seven tasks', () => {
  assert.match(html, /var TOTAL = STEPS\.length \+ 4;/);
  assert.match(html, /Kit\.progress\(Object\.keys\(S\.done\)\.length, TOTAL\)/);
});
