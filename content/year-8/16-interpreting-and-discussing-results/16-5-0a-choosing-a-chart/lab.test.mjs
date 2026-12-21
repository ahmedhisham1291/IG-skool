// The lab "Choosing a chart" (one topic: the kind of data and the question decide the chart).
//   node --test content/year-8/16-interpreting-and-discussing-results/16-5-0a-choosing-a-chart/lab.test.mjs
// Fails when the lab breaks a lab rule or when an accepted answer is not the chart for its job.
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

test('each slide has one chart for its job, as in the lesson notes', () => {
  // The notes: time series for change over time, dual bar for two sets side by side, compound bar
  // for parts and total, pie for parts of one whole, scatter for two measurements of the same
  // things, frequency diagram for grouped data, stem-and-leaf for every value.
  assert.deepEqual(
    data.slides.map((s) => s.ans),
    ['time', 'dual', 'compound', 'pie', 'scatter', 'freq', 'stem'],
  );
  const ids = data.charts.map((c) => c.id);
  for (const s of data.slides) assert.ok(ids.includes(s.ans));
  assert.match(data.slides[0].q, /change/);
  assert.match(data.slides[3].q, /share/);
  assert.match(data.slides[6].q, /every score/);
});

test('the club votes: a line between categories changes shape with the order', () => {
  const { votes } = data.clubs;
  const rotated = [...votes.slice(1), votes[0]];
  assert.notDeepEqual(votes, rotated);
  assert.deepEqual([...votes].sort(), [...rotated].sort());
  assert.equal(Math.max(...votes), 31);
  assert.ok(Math.max(...votes) <= data.clubs.max);
});

test('the lab reports progress over its eight tasks', () => {
  assert.match(html, /\.concat\(\['line'\]\)/);
  assert.equal(data.slides.length + 1, 8);
  assert.match(html, /Kit\.progress\(doneCount\(\), TOTAL\)/);
});
