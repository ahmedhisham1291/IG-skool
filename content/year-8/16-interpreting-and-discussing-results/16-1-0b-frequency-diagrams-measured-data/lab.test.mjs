// The lab "Frequency diagrams: measured data" (one topic: classes that meet, the two signs, bars that
// touch).
//   node --test content/year-8/16-interpreting-and-discussing-results/16-1-0b-frequency-diagrams-measured-data/lab.test.mjs
// Fails when the lab breaks a lab rule or when any answer the lab accepts is wrong.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { labProblems } from '../../../../tooling/labs/labs.mjs';

const html = readFileSync(new URL('./lab.html', import.meta.url), 'utf8');
const data = new Function(`return ${/Kit\.data\((\{[\s\S]*?\})\);\n/.exec(html)[1]}`)();
const sum = (l) => l.reduce((s, v) => s + v, 0);
const inClass = (a, b, v, end) => (end === 'low' ? a <= v && v < b : a < v && v <= b);
const homes = (edges, v, end) =>
  edges.slice(1).flatMap((b, i) => (inClass(edges[i], b, v, end) ? [i] : []));

test('the lab follows the lab rules', () => {
  assert.deepEqual(labProblems(html), []);
  assert.ok(html.length < 300 * 1024);
});

test('step 1: both blocks fall through the crack between 4 and 5, and stay in 0 to 5', () => {
  for (const v of data.crack.drops) assert.ok(v > 4 && v < 5);
});

test('step 2: every time has exactly one home, the one the signs give', () => {
  assert.deepEqual(
    data.signs.map((s) => homes(s.edges, s.v, s.end)),
    [[0], [0], [1], [1], [0]],
  );
});

test('step 3: twelve times, each in one class, frequencies 3, 4, 3, 2', () => {
  const { edges, times, freq } = data.stack;
  assert.equal(times.length, 12);
  const at = times.map((v) => homes(edges, v, 'high'));
  for (const h of at) assert.equal(h.length, 1);
  assert.deepEqual(
    edges.slice(1).map((_, i) => at.filter((h) => h[0] === i).length),
    freq,
  );
  assert.deepEqual(freq, [3, 4, 3, 2]);
});

test('practice: the two numbers, the three claims and the one right list of classes', () => {
  const { freq, edges, times } = data.stack;
  assert.equal(sum(data.friday), 12);
  assert.equal(data.practice.upTo20, times.filter((v) => v <= 20).length);
  assert.equal(data.practice.upTo20, 7);
  assert.equal(data.practice.more, data.friday[2] + data.friday[3] - freq[2] - freq[3]);
  assert.equal(data.practice.more, 4);
  assert.deepEqual(
    data.practice.claims.map((c) => c.ans),
    ['true', 'cant', 'false'],
  );
  assert.equal(sum(freq), 12);
  assert.deepEqual(homes(edges, 20, 'high'), [1]); // the second bar, not the third
  assert.equal(data.practice.classes, 1);
  assert.match(html, /rows: '0 < t ≤ 10, 10 < t ≤ 20, 20 < t ≤ 30', why: ''/);
});

test('your turn: equal classes, and 5 seconds is on a wall', () => {
  const { edges, target } = data.free;
  for (let i = 1; i < edges.length; i += 1) assert.equal(edges[i] - edges[i - 1], 1);
  assert.deepEqual(homes(edges, target, 'high'), [edges.indexOf(target) - 1]);
});

test('the lab reports progress over its seven tasks', () => {
  assert.match(html, /var TOTAL = STEPS\.length \+ 4;/);
  assert.match(html, /Kit\.progress\(Object\.keys\(S\.done\)\.length, TOTAL\)/);
});
