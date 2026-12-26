// The lab "Back-to-back stem-and-leaf" (one topic: build, read and compare a back-to-back stem-and-leaf diagram).
//   node --test content/year-8/115-interpreting-and-discussing-results/15-3-0a-back-to-back-stem-and-leaf-diagrams/lab.test.mjs
// Fails when the lab breaks a lab rule or when any answer the lab accepts is wrong.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { labProblems } from '../../../../tooling/labs/labs.mjs';

const html = readFileSync(new URL('./lab.html', import.meta.url), 'utf8');
const data = new Function(`return ${/Kit\.data\((\{[\s\S]*?\})\);\n/.exec(html)[1]}`)();

test('the lab follows the lab rules', () => {
  assert.deepEqual(labProblems(html), []);
  assert.ok(html.length < 300 * 1024);
});

const sorted = (v) => [...v].sort((a, b) => a - b);

test('nine values a side, at most three leaves in a row, one mode each', () => {
  for (const side of [data.left, data.right]) {
    assert.equal(side.values.length, 9);
    for (const stem of data.stems)
      assert.ok(side.values.filter((x) => Math.floor(x / 10) === stem).length <= 3);
    assert.ok(side.values.every((x) => data.stems.includes(Math.floor(x / 10))));
    const twice = sorted(side.values).filter((x, i, v) => x === v[i - 1]);
    assert.deepEqual(twice, [side.mode]);
  }
});

test('the medians 28 and 23, the ranges 23 and 33', () => {
  assert.equal(sorted(data.left.values)[4], 28);
  assert.equal(sorted(data.right.values)[4], 23);
  assert.deepEqual([data.left.median, data.right.median], [28, 23]);
  assert.equal(sorted(data.left.values)[8] - sorted(data.left.values)[0], 23); // 40 − 17
  assert.equal(sorted(data.right.values)[8] - sorted(data.right.values)[0], 33); // 45 − 12
  assert.deepEqual([data.left.range, data.right.range], [23, 33]);
});

test('the key: 4 | 2 on the left is 24', () => {
  assert.equal(data.key.stem * 10 + data.key.leaf, 24);
  assert.equal(data.key.ans, 24);
  assert.equal(data.key.options.filter((o) => o === 24).length, 1);
  assert.equal(data.left.values.filter((x) => x === 24).length, 1);
});

test('the lower median is faster; the smaller range is more consistent', () => {
  assert.equal(data.faster, data.left.median < data.right.median ? 'left' : 'right');
  assert.equal(data.steadier, data.left.range < data.right.range ? 'left' : 'right');
  assert.notEqual(data.faster, data.steadier);
});

test('the lab reports progress over its seven tasks', () => {
  assert.match(
    html,
    /var TASKS = \['build', 'key', 'mode', 'median', 'range', 'faster', 'steadier'\];/,
  );
  assert.match(html, /Kit\.progress\(doneCount\(\), TOTAL\)/);
});
