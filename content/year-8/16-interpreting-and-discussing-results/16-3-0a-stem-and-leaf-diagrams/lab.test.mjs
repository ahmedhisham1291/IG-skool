// The lab "Stem-and-leaf diagrams" (one topic: build a stem-and-leaf diagram in order, read it with
// its key, and find the mode, median and range).
//   node --test content/year-8/16-interpreting-and-discussing-results/16-3-0a-stem-and-leaf-diagrams/lab.test.mjs
// Fails when the lab breaks a lab rule or when any answer the lab accepts is wrong.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { labProblems } from '../../../../tooling/labs/labs.mjs';

const html = readFileSync(new URL('./lab.html', import.meta.url), 'utf8');
const data = new Function(`return ${/Kit\.data\((\{[\s\S]*?\})\);\n/.exec(html)[1]}`)();
const sorted = (v) => [...v].sort((a, b) => a - b);

test('the lab follows the lab rules', () => {
  assert.deepEqual(labProblems(html), []);
  assert.ok(html.length < 300 * 1024);
});

test('the homework diagram: mode, median, range and the key', () => {
  const h = data.homework;
  const s = sorted(h.values);
  assert.equal(s.length, 15);
  assert.deepEqual(s, [14, 18, 19, 23, 23, 23, 26, 27, 29, 31, 31, 33, 35, 40, 42]);
  const counts = new Map(s.map((x) => [x, s.filter((y) => y === x).length]));
  const most = Math.max(...counts.values());
  assert.deepEqual(
    [...counts].filter(([, c]) => c === most).map(([x]) => x),
    [h.mode],
  );
  assert.equal(s[7], h.median); // the 8th of 15
  assert.equal(s.at(-1) - s[0], h.range);
  assert.deepEqual([h.mode, h.median, h.range], [23, 27, 28]);
  assert.ok(h.rangeOptions.includes(28));
  assert.equal(h.key.ans, String(h.key.stem * 10 + h.key.leaf));
  assert.ok(s.includes(35));
  for (const x of s) assert.ok(h.stems.includes(Math.floor(x / 10)));
});

test('the seedlings: a decimal key', () => {
  const d = data.seeds;
  const s = sorted(d.values);
  assert.equal(s.length, 10);
  assert.equal(d.questions[0].ans, `${s.at(-1).toFixed(1)} cm`);
  assert.equal(d.questions[0].ans, '5.3 cm');
  assert.equal(((s[4] + s[5]) / 2).toFixed(1), '4.6');
  assert.equal(d.questions[1].ans, '4.6 cm');
  for (const q of d.questions) assert.equal(q.options.filter((o) => o === q.ans).length, 1);
});

test('the lab reports progress over its seven tasks', () => {
  assert.match(html, /var TASKS = \['build', 'key', 'mode', 'median', 'range', 'dec0', 'dec1'\];/);
  assert.match(html, /Kit\.progress\(doneCount\(\), TOTAL\)/);
});
