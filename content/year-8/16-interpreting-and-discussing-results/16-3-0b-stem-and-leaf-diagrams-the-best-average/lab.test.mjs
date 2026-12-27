// The lab "Stem-and-leaf diagrams: the best average" (mean, a mean for every row, one very different value).
//   node --test content/year-8/16-interpreting-and-discussing-results/16-3-0b-stem-and-leaf-diagrams-the-best-average/lab.test.mjs
// Fails when the lab breaks a lab rule or when any answer the lab accepts is wrong.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { labProblems } from '../../../../tooling/labs/labs.mjs';

const html = readFileSync(new URL('./lab.html', import.meta.url), 'utf8');
const data = new Function(`return ${/Kit\.data\((\{[\s\S]*?\})\);\n/.exec(html)[1]}`)();
const total = (v) => v.reduce((s, x) => s + x, 0);
const mean = (v) => total(v) / v.length;
const median = (v) => {
  const s = [...v].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

test('the lab follows the lab rules', () => {
  assert.deepEqual(labProblems(html), []);
  assert.ok(html.length < 300 * 1024);
});

test('step 1: eight boxes, 192 cherries, mean 24', () => {
  assert.equal(data.boxes.length, 8);
  assert.equal(total(data.boxes), 192);
  assert.equal(mean(data.boxes), data.mean);
});

test('step 2: the row means are 15, 24 and 42, and their mean is 27; row 4 has one box, row 2 five', () => {
  const row = (s) => data.boxes.filter((v) => Math.floor(v / 10) === s);
  assert.deepEqual([1, 2, 4].map(row).map(mean), data.wrong.rows);
  assert.equal(mean(data.wrong.rows), data.wrong.ans);
  assert.deepEqual([row(4).length, row(2).length, row(3).length], [1, 5, 0]);
});

test('step 3: the mean is 25 only at 60, and the median never moves', () => {
  const { still, start, goal, max } = data.pull;
  const at = (v) => [...still, v];
  assert.equal(mean(at(start)), 18);
  for (let v = 20; v <= max; v += 5) {
    assert.equal(mean(at(v)) === data.pull.mean, v === goal);
    assert.equal(median(at(v)), data.pull.median);
  }
});

test('practice: 27 and 32, 40%, seven values with no key, 125 cm', () => {
  const { low, part, lost, tall } = data.practice;
  assert.deepEqual([mean(low.v), median(low.v)], [low.mean, low.median]);
  assert.equal((100 * part.v.filter((x) => x > part.over).length) / part.v.length, part.ans);
  assert.ok(part.v.includes(part.over));
  assert.equal(lost.rows.flat().length, lost.count);
  assert.deepEqual([total(tall.v), mean(tall.v)], [tall.total, tall.ans]);
});

test('the game: every flash fits on its grid', () => {
  assert.ok(data.flash.most <= 48 && data.flash.least > 10);
  // The largest error has a stem of at most 4, so the diagram of the errors fits.
  assert.ok(data.flash.limit - data.flash.least < 50);
});

test('the lab reports progress over its seven tasks', () => {
  assert.match(html, /var TOTAL = STEPS\.length \+ 4;/);
  assert.match(html, /Kit\.progress\(Object\.keys\(S\.done\)\.length, TOTAL\)/);
});
