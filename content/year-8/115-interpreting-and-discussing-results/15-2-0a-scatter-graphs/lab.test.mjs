// The lab "Scatter graphs" (one topic: plotting, correlation, the line of best fit and estimates).
//   node --test content/year-8/115-interpreting-and-discussing-results/15-2-0a-scatter-graphs/lab.test.mjs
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

const points = [...data.team.given, ...data.team.plot.map((p) => p.at)];
const sum = (v) => v.reduce((a, b) => a + b, 0);
/** Pearson's r and the least squares line of a list of points. */
function fit(pts) {
  const mx = sum(pts.map((p) => p[0])) / pts.length;
  const my = sum(pts.map((p) => p[1])) / pts.length;
  const xy = sum(pts.map(([x, y]) => (x - mx) * (y - my)));
  const xx = sum(pts.map(([x]) => (x - mx) ** 2));
  const yy = sum(pts.map(([, y]) => (y - my) ** 2));
  return { r: xy / Math.sqrt(xx * yy), at: (x) => my + (xy / xx) * (x - mx) };
}
const drawn = (x) => data.line.c + data.line.m * x;

test('the eight players fit the grid, and no point to plot reads the same both ways', () => {
  assert.equal(points.length, 8);
  assert.equal(new Set(points.map((p) => p[0])).size, 8);
  for (const [x, y] of points) assert.ok(x >= 0 && x <= 10 && y >= 0 && y <= 20 && x !== y);
  assert.ok(!points.some(([x]) => x === data.estimate.x)); // Malak is not on the graph
});

test('the line of best fit is close to the least squares line, with points on both sides', () => {
  const f = fit(points);
  assert.ok(f.r > 0.95);
  for (const x of [1, 9]) assert.ok(Math.abs(f.at(x) - drawn(x)) < 0.5);
  assert.ok(points.some(([x, y]) => y > drawn(x)) && points.some(([x, y]) => y < drawn(x)));
});

test('every line the lab accepts has points on both sides', () => {
  const accepted = [];
  for (let a = 0; a <= 20; a += 1)
    for (let b = 0; b <= 20; b += 1) {
      const at = (x) => a + ((b - a) * x) / 10;
      const gaps = points.map(([x, y]) => y - at(x));
      const near = [1, 9].every((x) => Math.abs(at(x) - drawn(x)) <= data.line.near);
      const sides = [gaps.filter((g) => g > 0.01).length, gaps.filter((g) => g < -0.01).length];
      if (near && Math.min(...sides) >= data.line.side) accepted.push([a, b]);
    }
  assert.deepEqual(accepted, [
    [3, 19],
    [3, 20],
    [4, 18],
    [4, 19],
    [5, 18],
  ]);
});

test('the estimate at 6 hours is 13, inside the data; 25 hours is outside', () => {
  assert.equal(drawn(6), 13);
  assert.equal(Math.round(fit(points).at(6)), 13);
  assert.equal(data.estimate.ans, 13);
  assert.equal(data.estimate.options.filter((o) => o === 13).length, 1);
  const xs = points.map((p) => p[0]);
  assert.deepEqual([Math.min(...xs), Math.max(...xs)], [1, 9]);
  assert.ok(drawn(25) > 20); // more than all 20 throws: the line cannot be used there
});

test('the types and strengths of correlation', () => {
  for (const g of data.graphs) {
    const { r } = fit(g.pts);
    assert.equal(g.type, Math.abs(r) < 0.25 ? 'none' : r > 0 ? 'pos' : 'neg', g.t);
    if (g.strength === 'strong') assert.ok(Math.abs(r) > 0.95, g.t);
    if (g.strength === 'weak') assert.ok(Math.abs(r) > 0.4 && Math.abs(r) < 0.8, g.t);
    for (const [x, y] of g.pts) assert.ok(x >= (g.xmin ?? 0) && x <= g.xmax && y <= g.ymax);
  }
  assert.deepEqual(
    data.graphs.map((g) => g.type),
    ['neg', 'none', 'pos'],
  );
  assert.ok(fit(data.beach.pts).r > 0.95);
});

test('the lab reports progress over its seven tasks', () => {
  assert.match(
    html,
    /var TASKS = \['plot', 'type', 'strength', 'fit', 'est', 'outside', 'cause'\];/,
  );
  assert.match(html, /Kit\.progress\(doneCount\(\), TOTAL\)/);
});
