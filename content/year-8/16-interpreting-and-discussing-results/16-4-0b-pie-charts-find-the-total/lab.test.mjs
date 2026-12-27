// The lab "Pie charts: find the total" (copies of a sector, degrees for one, the same number in two charts).
//   node --test content/year-8/16-interpreting-and-discussing-results/16-4-0b-pie-charts-find-the-total/lab.test.mjs
// Fails when the lab breaks a lab rule or when any answer the lab accepts is wrong.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { labProblems } from '../../../../tooling/labs/labs.mjs';

const html = readFileSync(new URL('./lab.html', import.meta.url), 'utf8');
const data = new Function(`return ${/Kit\.data\((\{[\s\S]*?\})\);\n/.exec(html)[1]}`)();
const whole = (deg, n) => (360 * n) / deg;

test('the lab follows the lab rules', () => {
  assert.deepEqual(labProblems(html), []);
  assert.ok(html.length < 300 * 1024);
});

test('step 1: six copies of 60 degrees, 42 cookies', () => {
  const { deg, n, copies, total } = data.copy;
  assert.equal(360 / deg, copies);
  assert.equal(whole(deg, n), total);
});

test('step 2: 9 degrees for one, and the table adds up', () => {
  const { total, one, rows } = data.table;
  assert.equal(360 / total, one);
  for (const [, deg, kids] of rows) assert.equal(deg / one, kids);
  assert.equal(
    rows.reduce((s, r) => s + r[1], 0),
    360,
  );
  assert.equal(
    rows.reduce((s, r) => s + r[2], 0),
    total,
  );
});

test('step 3: every stop gives a whole total, only 60 degrees gives 144', () => {
  const { n, a, totalA, stops, start, goal, totalB } = data.same;
  assert.equal(whole(a, n), totalA);
  assert.equal(totalB, 2 * totalA);
  assert.ok(stops.includes(start) && start !== goal);
  for (const d of stops) assert.ok(Number.isInteger(whole(d, n)), `${d}`);
  assert.deepEqual(
    stops.filter((d) => whole(d, n) === totalB),
    [goal],
  );
});

test('practice: 45 songs, 24 people and not 64, 27 kites, P is the bigger school', () => {
  const { songs, trap, percent, bigger } = data.practice;
  assert.equal(whole(songs.deg, songs.n), songs.ans);
  assert.equal(whole(trap.a, trap.na), trap.ta);
  assert.equal(whole(trap.b, trap.nb), trap.ans);
  assert.notEqual(trap.na, trap.nb);
  assert.notEqual(2 * trap.ta, trap.ans);
  assert.equal((percent.pct * percent.total) / 100, percent.ans);
  assert.ok(whole(bigger.P, bigger.n) > whole(bigger.Q, bigger.n));
});

test('the game: every sector fits a whole number of times', () => {
  for (const d of data.cat.angles) assert.equal(360 % d, 0);
  assert.ok(data.cat.steps < data.cat.rounds);
});

test('the lab reports progress over its seven tasks', () => {
  assert.match(html, /var TOTAL = STEPS\.length \+ 4;/);
  assert.match(html, /Kit\.progress\(Object\.keys\(S\.done\)\.length, TOTAL\)/);
});
