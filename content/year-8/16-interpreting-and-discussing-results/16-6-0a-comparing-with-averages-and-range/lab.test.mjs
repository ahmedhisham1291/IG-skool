// The lab "Comparing with averages and range" (one topic: compare two sets with an average and the
// range; an extreme value; groups of different sizes).
//   node --test content/year-8/16-interpreting-and-discussing-results/16-6-0a-comparing-with-averages-and-range/lab.test.mjs
// Fails when the lab breaks a lab rule or when any answer the lab accepts is wrong.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { labProblems } from '../../../../tooling/labs/labs.mjs';

const html = readFileSync(new URL('./lab.html', import.meta.url), 'utf8');
const data = new Function(`return ${/Kit\.data\((\{[\s\S]*?\})\);\n/.exec(html)[1]}`)();
const sum = (v) => v.reduce((s, x) => s + x, 0);
const mean = (v) => sum(v) / v.length;
const median = (v) => {
  const s = [...v].sort((a, b) => a - b);
  const n = s.length;
  return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
};
const range = (v) => Math.max(...v) - Math.min(...v);

test('the lab follows the lab rules', () => {
  assert.deepEqual(labProblems(html), []);
  assert.ok(html.length < 300 * 1024);
});

test('the two teams: the notes example', () => {
  const [a, b] = data.teams;
  assert.deepEqual(a.goals, [2, 3, 1]);
  assert.deepEqual(b.goals, [4, 0, 5]);
  assert.deepEqual([mean(a.goals), mean(b.goals)], [2, 3]);
  assert.deepEqual([range(a.goals), range(b.goals)], [2, 5]);
  for (const t of data.teams) {
    assert.equal(t.mean, mean(t.goals));
    assert.equal(t.range, range(t.goals));
    assert.ok(Number.isInteger(t.mean)); // the stacks can be levelled exactly
  }
  assert.equal(data.more, 'B');
  assert.equal(data.steadier, 'A');
});

test('one extreme value pulls the mean, not the median', () => {
  const t = data.trip;
  const after = [...t.vals.slice(0, -1), t.to];
  assert.equal(sum(t.vals), 40);
  assert.equal((Math.round(mean(t.vals) * 10) / 10).toString(), '5.7');
  assert.equal(sum(after), 63);
  assert.equal(mean(after), 9);
  assert.equal(median(t.vals), 6);
  assert.equal(median(after), 6);
  assert.ok(t.to <= t.max && t.to % 5 === 0); // reached by taps of 5 minutes from 7
});

test('groups of different sizes: compare means, not totals', () => {
  const { x, y, better } = data.classes;
  assert.deepEqual([x.total / x.n, y.total / y.n], [12, 10]);
  assert.ok(y.total > x.total);
  assert.equal(better, 'X');
});

test('the lab reports progress over its six tasks', () => {
  assert.match(html, /var TASKS = \['levelA', 'levelB', 'more', 'steadier', 'outlier', 'sizes'\];/);
  assert.match(html, /Kit\.progress\(doneCount\(\), TOTAL\)/);
});
