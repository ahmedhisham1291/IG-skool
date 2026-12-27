// The lab "Time series graphs: compare and estimate" (two lines, between points, use a trend).
//   node --test content/year-8/16-interpreting-and-discussing-results/16-2-0b-time-series-graphs-compare-and-estimate/lab.test.mjs
// Fails when the lab breaks a lab rule or when any answer the lab accepts is wrong.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { labProblems } from '../../../../tooling/labs/labs.mjs';

const html = readFileSync(new URL('./lab.html', import.meta.url), 'utf8');
const data = new Function(`return ${/Kit\.data\((\{[\s\S]*?\})\);\n/.exec(html)[1]}`)();
const gaps = (a, b) => a.map((v, i) => Math.abs(v - b[i]));

test('the lab follows the lab rules', () => {
  assert.deepEqual(labProblems(html), []);
  assert.ok(html.length < 300 * 1024);
});

test('step 1: the lines meet in week 3 only, and every point is on a grid line', () => {
  const same = gaps(data.kites, data.umbrellas).map((g) => g === 0);
  assert.deepEqual(same, [false, false, true, false, false]);
  assert.ok([...data.kites, ...data.umbrellas].every((v) => v % 5 === 0 && v <= data.max));
});

test('step 2: half way between 10 and 20 minutes the ice is about 34 g', () => {
  const { mins, g, at, ans } = data.ice;
  assert.equal((mins[1] + mins[2]) / 2, at);
  assert.equal((g[1] + g[2]) / 2, ans);
});

test('step 3: 14 kites are more than last week on a falling line, 35 umbrellas less on a rising one', () => {
  assert.ok(data.left.kites > data.kites[4] && data.kites[4] < data.kites[3]);
  assert.ok(data.left.umbrellas < data.umbrellas[4] && data.umbrellas[4] > data.umbrellas[3]);
});

test('practice: only 13:00 was hotter, the difference is 14, the biggest gap is week 2', () => {
  const { hot, clubs, gap, points } = data.practice;
  const hotter = Object.entries(hot.extra).filter(([, c]) => c > Math.max(...hot.c));
  assert.deepEqual(hotter, [['13', 24]]);
  assert.equal(clubs.swim[clubs.week - 1] - clubs.run[clubs.week - 1], clubs.ans);
  assert.deepEqual(gaps(gap.a, gap.b), [4, 12, 3, 7, 2]);
  assert.equal(gap.ans, 1);
  assert.equal(points.ans, 8);
});

test('the game: sales always rise for three weeks, then always fall, so what the kids say is true', () => {
  const { step, wobble, start, rounds } = data.free;
  assert.ok(step > wobble);
  assert.equal(start.length + rounds, 8);
  assert.match(html, /st\.v\.length >= 6 \? -1 : 1/);
});

test('the lab reports progress over its seven tasks', () => {
  assert.match(html, /var TOTAL = STEPS\.length \+ 4;/);
  assert.match(html, /Kit\.progress\(Object\.keys\(S\.done\)\.length, TOTAL\)/);
});
