// The lab "Time series graphs" (one topic: draw and read time series graphs, trends, estimates).
//   node --test content/year-8/16-interpreting-and-discussing-results/16-2-0a-time-series-graphs/lab.test.mjs
// Fails when the lab breaks a lab rule or when any answer the lab accepts is wrong.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { labProblems } from '../../../../tooling/labs/labs.mjs';

const html = readFileSync(new URL('./lab.html', import.meta.url), 'utf8');
const data = new Function(`return ${/Kit\.data\((\{[\s\S]*?\})\);\n/.exec(html)[1]}`)();
const changes = (v) => v.slice(1).map((x, i) => x - v[i]);
const between = (v, at) =>
  v[Math.floor(at)] + (v[Math.floor(at) + 1] - v[Math.floor(at)]) * (at % 1);

test('the lab follows the lab rules', () => {
  assert.deepEqual(labProblems(html), []);
  assert.ok(html.length < 300 * 1024);
});

test('the phone: the points, the half-year estimate and the biggest fall', () => {
  const p = data.phone;
  assert.deepEqual(p.vals, [18000, 13500, 10500, 8500, 7500]);
  for (const v of p.vals) assert.equal(v % p.snap, 0);
  assert.equal(between(p.vals, 0.5), 15750); // (18 000 + 13 500) ÷ 2, the notes' example
  assert.ok(p.options.includes(p.half) && p.half === 15750);
  assert.deepEqual(changes(p.vals), [-4500, -3000, -2000, -1000]); // a smaller loss each year
});

test('the padel club: the biggest rise is not into the highest point', () => {
  const c = changes(data.club.vals);
  assert.deepEqual(c, [8, 3, 2, 11, 2]);
  assert.equal(c.indexOf(Math.max(...c)), data.club.rise);
  assert.notEqual(data.club.rise, c.length - 1);
});

test('the trends', () => {
  const trend = (v) => {
    const c = changes(v);
    if (c.every((d) => d >= 0) && v.at(-1) > v[0]) return 'up';
    if (c.every((d) => d <= 0) && v.at(-1) < v[0]) return 'down';
    return 'none';
  };
  assert.deepEqual(
    data.trends.map((g) => trend(g.vals)),
    data.trends.map((g) => g.ans),
  );
  assert.deepEqual(
    data.trends.map((g) => g.ans),
    ['up', 'down', 'none'],
  );
});

test('the temperature: 23 °C at 11:00, the biggest fall from 16:00 to 18:00', () => {
  const t = data.temp;
  assert.equal(t.xs[Math.floor(t.at)], '10:00');
  assert.equal(between(t.vals, t.at), 23);
  const c = changes(t.vals);
  assert.equal(c.indexOf(Math.min(...c)), t.fall);
  assert.equal(c[t.fall], -4);
  assert.equal(c.filter((d) => d === -4).length, 1);
});

test('the lab reports progress over its six tasks', () => {
  assert.match(html, /var TASKS = \['plot', 'half', 'rise', 'trend', 'temp1', 'temp2'\];/);
  assert.match(html, /Kit\.progress\(doneCount\(\), TOTAL\)/);
});
