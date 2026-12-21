// The lab "Frequency diagrams" (one topic: draw and read frequency diagrams for counted and
// measured data).
//   node --test content/year-8/16-interpreting-and-discussing-results/16-1-0a-frequency-diagrams/lab.test.mjs
// Fails when the lab breaks a lab rule or when any answer the lab accepts is wrong.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { labProblems } from '../../../../tooling/labs/labs.mjs';

const html = readFileSync(new URL('./lab.html', import.meta.url), 'utf8');
const data = new Function(`return ${/Kit\.data\((\{[\s\S]*?\})\);\n/.exec(html)[1]}`)();
const sum = (l) => l.reduce((s, v) => s + v, 0);
// Classes a < x ≤ b.
const classOf = (edges, v) =>
  edges.findIndex((e, i) => i + 1 < edges.length && v > e && v <= edges[i + 1]);

test('the lab follows the lab rules', () => {
  assert.deepEqual(labProblems(html), []);
  assert.ok(html.length < 300 * 1024);
});

test('each speed goes in exactly one class, boundaries by the ≤ sign', () => {
  const { edges, speeds, freq } = data.sort;
  const counts = [0, 0, 0];
  for (const v of speeds) counts[classOf(edges, v)] += 1;
  assert.deepEqual(counts, freq);
  assert.deepEqual(freq, [3, 6, 2]);
  assert.equal(classOf(edges, 70), 0);
  assert.equal(classOf(edges, 80), 1);
});

test('the built diagram and the read answers', () => {
  assert.equal(sum(data.build.freq), 20);
  assert.ok(Math.max(...data.build.freq) <= data.build.max);
  const r = data.read;
  assert.deepEqual(
    r.questions.map((q) => q.ans),
    [r.freq[1], r.freq[2] - r.freq[3], sum(r.freq)],
  );
  assert.deepEqual(
    r.questions.map((q) => q.ans),
    [6, 5, 26],
  );
  for (const q of r.questions) assert.equal(q.options.filter((o) => o === q.ans).length, 1);
});

test('the claims about the speed camera', () => {
  const c = data.claims;
  assert.equal(sum(c.freq), 28);
  assert.equal(c.freq[3] + c.freq[4], 17); // over 80 km/h: 80 < s ≤ 90 and 90 < s ≤ 100
  assert.equal(classOf(c.edges, 80), 2); // 70 < s ≤ 80, not the 80 < s ≤ 90 bar
  assert.deepEqual(
    c.list.map((x) => x.ans),
    ['true', 'true', 'cant', 'false'],
  );
});

test('counted data have gaps, measured data touch', () => {
  assert.deepEqual(
    data.gaps.map((g) => g.counted),
    [true, false, true, false],
  );
  for (const g of data.gaps) assert.equal(sum(g.freq), 20);
});

test('the lab reports progress over its seven tasks', () => {
  assert.match(
    html,
    /var TASKS = \['sort', 'build', 'read0', 'read1', 'read2', 'claims', 'gaps'\];/,
  );
  assert.match(html, /Kit\.progress\(doneCount\(\), TOTAL\)/);
});
