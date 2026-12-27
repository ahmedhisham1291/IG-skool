// The lab "Choosing a chart: change, links and groups" (one topic: the question picks the tool).
//   node --test content/year-8/16-interpreting-and-discussing-results/16-5-0c-choosing-a-chart-change-links-and-groups/lab.test.mjs
// Fails when the lab breaks a lab rule or when any answer the lab accepts is wrong.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { labProblems } from '../../../../tooling/labs/labs.mjs';

const html = readFileSync(new URL('./lab.html', import.meta.url), 'utf8');
const data = new Function(`return ${/Kit\.data\((\{[\s\S]*?\})\);\n/.exec(html)[1]}`)();
const steps = (l) => l.slice(1).map((v, i) => v - l[i]);

test('the lab follows the lab rules', () => {
  assert.deepEqual(labProblems(html), []);
  assert.ok(html.length < 300 * 1024);
});

test('slide 1: the bean plant grows fastest from week 3 to week 4, and only there', () => {
  const grew = steps(data.bean.cm);
  assert.deepEqual(grew, [3, 2, 6, 3]);
  assert.equal(grew.indexOf(Math.max(...grew)), data.bean.fastest);
  assert.equal(grew.filter((g) => g === 6).length, 1);
  assert.ok(Math.max(...data.bean.cm) <= data.bean.max);
});

test('slide 2: taller students mostly, not always, jump further', () => {
  const byHeight = [...data.jumps].sort((p, q) => p.h - q.h);
  const up = steps(byHeight.map((d) => d.j)).map((s) => s > 0);
  assert.deepEqual(up, [true, false, true, true]);
  const of = (n) => data.jumps.find((d) => d.n === n);
  assert.ok(of('Hussein').h > of('Rehab').h);
  assert.deepEqual([of('Hussein').j, of('Rehab').j], [165, 170]);
});

test('slide 3: every score has a stem, and stem 2 holds 3, 7, 3', () => {
  assert.equal(data.scores.length, 8);
  assert.deepEqual(
    data.scores.filter((v) => Math.floor(v / 10) === 2).map((v) => v % 10),
    [3, 7, 3],
  );
  assert.ok(data.scores.every((v) => v >= 0 && v < 40));
});

test('practice: the tools, the fall, the hidden scores and the four places', () => {
  assert.deepEqual(
    data.practice.tools.map((q) => q.ans),
    ['time', 'scatter', 'freq', 'stem'],
  );
  const change = steps(data.practice.shop.sold);
  assert.deepEqual(change, [8, 6, -11, 3]);
  assert.equal(data.practice.shop.fall, 11);
  assert.deepEqual(data.practice.hidden.freq, [2, 5, 4]);
  // Diagram B on the same slide: the rows have as many leaves as diagram A has people.
  assert.match(
    html,
    /\[\[4, 9\], \[2, 5, 5, 5, 8\], \[0, 3, 3, 7\]\]|\[4, 9\],\s+\[2, 5, 5, 5, 8\],\s+\[0, 3, 3, 7\],/,
  );
  assert.equal(new Set(data.practice.venn.map((k) => `${k.f}${k.p}`)).size, 4);
});

test('the lab reports progress over its seven tasks', () => {
  assert.match(html, /var TOTAL = STEPS\.length \+ 4;/);
  assert.match(html, /Kit\.progress\(Object\.keys\(S\.done\)\.length, TOTAL\)/);
});
