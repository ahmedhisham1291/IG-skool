// The lab "Using statistics: choose the average" (three averages, a frequency table, the best one).
//   node --test content/year-8/16-interpreting-and-discussing-results/16-6-0b-using-statistics-choose-the-average/lab.test.mjs
// Fails when the lab breaks a lab rule or when any answer the lab accepts is wrong.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { labProblems } from '../../../../tooling/labs/labs.mjs';

const html = readFileSync(new URL('./lab.html', import.meta.url), 'utf8');
const data = new Function(`return ${/Kit\.data\((\{[\s\S]*?\})\);\n/.exec(html)[1]}`)();
const sorted = (v) => [...v].sort((a, b) => a - b);
const total = (v) => v.reduce((s, x) => s + x, 0);
const mean = (v) => total(v) / v.length;
const median = (v) => {
  const s = sorted(v);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const modes = (v) => {
  const n = (x) => v.filter((y) => y === x).length;
  const top = Math.max(...v.map(n));
  return top < 2 ? [] : [...new Set(sorted(v).filter((x) => n(x) === top))];
};
const flat = (rows) => rows.flatMap(([x, f]) => Array(f).fill(x));

test('the lab follows the lab rules', () => {
  assert.deepEqual(labProblems(html), []);
  assert.ok(html.length < 300 * 1024);
});

test('step 1: mode 3, median 5, mean 6', () => {
  const t = data.three;
  assert.deepEqual([modes(t.v), median(t.v), total(t.v), mean(t.v)], [[t.mode], t.median, 30, 6]);
});

test('step 2: ten matches, 14 goals, mode 2, mean 1.4', () => {
  const t = data.table;
  const v = flat(t.rows);
  assert.deepEqual([v.length, total(v), modes(v), mean(v)], [t.n, t.total, [t.mode], t.mean]);
});

test('step 3: size 38, 50 pounds against a mean of 100, 20 seconds', () => {
  const { shoes, money, times } = data.pick;
  assert.deepEqual(modes(shoes), [38]);
  assert.deepEqual([median(money), mean(money), modes(money)], [50, 100, []]);
  assert.equal(mean(times), 20);
});

test('practice: no mode, only the mean changes, 2 pets, a mean of 20 with a median of 12', () => {
  const { none, cat, table, advert } = data.practice;
  assert.deepEqual(modes(none), []);
  const was = [...cat.was, cat.last];
  const now = [...cat.was, cat.now];
  assert.deepEqual([median(was), median(now), mean(was), mean(now)], [8, 8, 8, 15.4]);
  assert.equal(median(flat(table.rows)), table.ans);
  assert.deepEqual([mean(advert), median(advert)], [20, 12]);
});

test('the game: every secret list can be built, and none is open at the start', () => {
  const { start, most, levels } = data.build;
  const open = (v, w) =>
    (w.mode === undefined || String(modes(v)) === (w.mode ? String(w.mode) : '')) &&
    (w.median === undefined || median(v) === w.median) &&
    (w.mean === undefined || mean(v) === w.mean);
  for (const { want, one } of levels) {
    assert.ok(open(one, want));
    assert.ok(!open(start, want));
    assert.ok(one.every((x) => x >= 1 && x <= most));
  }
});

test('the lab reports progress over its seven tasks', () => {
  assert.match(html, /var TOTAL = STEPS\.length \+ 4;/);
  assert.match(html, /Kit\.progress\(Object\.keys\(S\.done\)\.length, TOTAL\)/);
});
