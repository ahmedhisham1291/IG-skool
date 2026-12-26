// The lab "Frequency polygons" (one topic: midpoints, plotting, reading and comparing frequency polygons).
//   node --test content/year-8/115-interpreting-and-discussing-results/15-1-0a-frequency-polygons/lab.test.mjs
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

const total = (f) => f.reduce((a, b) => a + b, 0);
const count = (f, lo, hi) =>
  total(f.filter((_, i) => data.classes[i][0] >= lo && data.classes[i][1] <= hi));

test('the classes touch, and their midpoints are 5, 15, 25 and 35', () => {
  assert.deepEqual(
    data.classes.map(([a, b]) => (a + b) / 2),
    [5, 15, 25, 35],
  );
  data.classes.slice(1).forEach(([a], i) => assert.equal(a, data.classes[i][1]));
});

test('both classes have 30 students, and every frequency fits the grid', () => {
  assert.equal(total(data.m), 30);
  assert.equal(total(data.n), 30);
  assert.equal(data.students, 30);
  assert.ok(Math.max(...data.m, ...data.n) <= data.max);
});

test('the readings: 12 students from 30 minutes, 2 + 6 = 8 under 20 minutes', () => {
  assert.deepEqual(
    data.reads.map((r) => count(data.n, r.lo, r.hi)),
    [12, 8],
  );
  for (const r of data.reads) {
    assert.equal(r.ans, count(data.n, r.lo, r.hi));
    assert.equal(r.options.filter((o) => o === r.ans).length, 1);
  }
});

test('9N peaks further to the right, and its estimated mean is longer', () => {
  assert.equal(data.m.indexOf(Math.max(...data.m)), data.peaks.m);
  assert.equal(data.n.indexOf(Math.max(...data.n)), data.peaks.n);
  assert.ok(data.peaks.n > data.peaks.m);
  const mean = (f) => total(f.map((x, i) => (x * total(data.classes[i])) / 2)) / total(f);
  assert.ok(mean(data.n) > mean(data.m));
});

test('the claims: true, false, cannot tell, true', () => {
  const truth = (c) => {
    if (c.op === 'single') return 'tell';
    const n = count(data[c.set], c.lo, c.hi);
    return String(c.op === 'is' ? n === c.v : n > c.v);
  };
  assert.deepEqual(data.claims.map(truth), ['true', 'false', 'tell', 'true']);
  assert.deepEqual(
    data.claims.map((c) => c.ans),
    data.claims.map(truth),
  );
  assert.equal(data.claims[3].v, data.students / 2); // "more than half"
});

test('the lab reports progress over its seven tasks', () => {
  assert.match(
    html,
    /var TASKS = \['mid', 'plot', 'read1', 'read2', 'peaks', 'compare', 'claims'\];/,
  );
  assert.match(html, /Kit\.progress\(doneCount\(\), TOTAL\)/);
});
