// The lab "Time series graphs: draw and read" (towers to a graph, the steepest piece, the trend).
//   node --test content/year-8/16-interpreting-and-discussing-results/16-2-0a-time-series-graphs/lab.test.mjs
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

test('step 1: five days, and every tower fits the axis', () => {
  assert.equal(data.late.v.length, data.days.length);
  assert.ok(Math.max(...data.late.v) <= data.late.max);
});

test('step 2: the biggest rise is Sunday to Monday, the biggest change is the fall at the end', () => {
  const d = steps(data.song.v);
  assert.deepEqual(d, [15, 10, 10, -30]);
  assert.equal(d.indexOf(Math.max(...d)), data.song.rise);
  assert.equal(d.indexOf(-30), data.song.most);
  assert.ok(d.every((v, i) => i === data.song.most || Math.abs(v) < 30));
});

test('step 3: every trend goes one way over the whole time, with one step the other way', () => {
  for (const t of data.trends) {
    assert.equal(Math.sign(t.v[4] - t.v[0]), t.way, t.name);
    assert.equal(steps(t.v).filter((d) => Math.sign(d) === -t.way).length, 1, t.name);
    assert.ok(Math.max(...t.v) <= t.max);
  }
});

test('practice: the axis fits, Tuesday is 35, and the heights do not give the order away', () => {
  const { join, scale, read } = data.practice;
  assert.deepEqual(
    scale.opts.filter((m) => m >= Math.max(...scale.v) && m < 2 * Math.max(...scale.v)),
    [scale.ans],
  );
  assert.equal(data.days[read.day], 'Tue');
  assert.equal(read.v[read.day], 35);
  assert.notDeepEqual(
    [...join].sort((p, q) => p - q),
    join,
  );
});

test('the lab reports progress over its seven tasks', () => {
  assert.match(html, /var TOTAL = STEPS\.length \+ 4;/);
  assert.match(html, /Kit\.progress\(Object\.keys\(S\.done\)\.length, TOTAL\)/);
});
