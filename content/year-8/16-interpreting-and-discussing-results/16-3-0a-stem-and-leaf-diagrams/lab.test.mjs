// The lab "Stem-and-leaf diagrams: build and read" (hang, order, key, mode, median, range).
//   node --test content/year-8/16-interpreting-and-discussing-results/16-3-0a-stem-and-leaf-diagrams/lab.test.mjs
// Fails when the lab breaks a lab rule or when any answer the lab accepts is wrong.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { labProblems } from '../../../../tooling/labs/labs.mjs';

const html = readFileSync(new URL('./lab.html', import.meta.url), 'utf8');
const data = new Function(`return ${/Kit\.data\((\{[\s\S]*?\})\);\n/.exec(html)[1]}`)();
const sorted = (v) => [...v].sort((a, b) => a - b);
const often = (v, x) => v.filter((y) => y === x).length;

test('the lab follows the lab rules', () => {
  assert.deepEqual(labProblems(html), []);
  assert.ok(html.length < 300 * 1024);
});

test('steps 1 and 2: nine whole numbers on stems 0 to 3; only rows 2 and 3 are out of order', () => {
  const v = data.planes;
  assert.equal(v.length, 9);
  assert.ok(v.every((x) => Number.isInteger(x) && x < 40));
  const rows = [0, 1, 2, 3].map((s) => v.filter((x) => Math.floor(x / 10) === s));
  const mixed = rows.map((r) => String(r) !== String(sorted(r)));
  assert.deepEqual(mixed, [false, false, true, true]);
  assert.deepEqual([rows[2].length, rows[3].length], [3, 3]);
});

test('step 3: mode 32, median 26, range 27', () => {
  const v = sorted(data.planes);
  assert.deepEqual(data.read, { mode: 32, median: v[4], range: v[8] - v[0] });
  assert.deepEqual(
    v.filter((x) => often(v, x) > 1),
    [32, 32],
  );
});

test('practice: the mode 34, the lost 17, four values over 40, the median 24', () => {
  const { alone, lost, over, middle } = data.practice;
  assert.equal(alone.v.filter((x) => x % 10 === 4).length, 6);
  assert.equal(often(alone.v, alone.ans), 3);
  assert.equal(often(lost.v, lost.ans), 2);
  assert.equal(over.v.filter((x) => x > over.limit).length, over.ans);
  assert.ok(over.v.includes(over.limit));
  assert.equal((middle.v[3] + middle.v[4]) / 2, middle.ans);
  assert.deepEqual(middle.v, sorted(middle.v));
});

test('no decimal keys: they belong to a later book', () => {
  assert.ok(!/means \d+\.\d/.test(html));
});

test('the lab reports progress over its seven tasks', () => {
  assert.match(html, /var TOTAL = STEPS\.length \+ 4;/);
  assert.match(html, /Kit\.progress\(Object\.keys\(S\.done\)\.length, TOTAL\)/);
});
