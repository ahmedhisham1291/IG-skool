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

test('each flight goes in exactly one class, boundaries by the ≤ sign', () => {
  const { edges, flights, freq } = data.sort;
  const counts = [0, 0, 0];
  for (const v of flights) counts[classOf(edges, v)] += 1;
  assert.deepEqual(counts, freq);
  assert.deepEqual(freq, [4, 4, 3]);
  assert.equal(classOf(edges, 10), 0);
  assert.equal(classOf(edges, 15), 1);
});

test('the built diagram and the read answers', () => {
  assert.equal(sum(data.build.freq), 24);
  assert.equal(data.build.total, 24);
  // The table beside the diagram says the same as the data.
  const rows = [...html.matchAll(/<td>(\d+) &lt; <i>t<\/i> ≤ (\d+)<\/td>\s*<td>(\d+)<\/td>/g)];
  assert.deepEqual(
    rows.map((m) => [Number(m[1]), Number(m[2]), Number(m[3])]),
    data.build.freq.map((f, i) => [data.build.edges[i], data.build.edges[i + 1], f]),
  );
  assert.ok(Math.max(...data.build.freq) <= data.build.max);
  const r = data.read;
  assert.deepEqual(
    r.questions.map((q) => q.ans),
    [r.cats[r.freq.indexOf(Math.max(...r.freq))], r.freq[2] + r.freq[3], sum(r.freq)],
  );
  assert.deepEqual(
    r.questions.map((q) => q.ans),
    ['6–8', 14, 27],
  );
  for (const q of r.questions) assert.equal(q.options.filter((o) => o === q.ans).length, 1);
});

test('the claims about the sack race', () => {
  const c = data.claims;
  assert.equal(sum(c.freq), 26);
  assert.equal(c.freq[0] + c.freq[1], 12); // 20 seconds or less: 10 < t ≤ 15 and 15 < t ≤ 20
  assert.equal(classOf(c.edges, 12), 0); // the winner can be at 12 seconds, or anywhere in 10 < t ≤ 15
  assert.equal(classOf(c.edges, 25), 2); // 20 < t ≤ 25, not the 25 < t ≤ 30 bar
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
