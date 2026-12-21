// The lab "Misleading graphs" (one topic: a cut axis, uneven steps and pictures that grow both ways).
//   node --test content/year-8/16-interpreting-and-discussing-results/16-5-0b-misleading-graphs/lab.test.mjs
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

test('the cut axis: bars of 4 and 12 look 3 times as tall; really about 1.1', () => {
  const [jan, feb] = data.sales.vals;
  const cut = data.sales.cut;
  assert.deepEqual([jan - cut, feb - cut], [4, 12]); // the notes' example
  assert.equal((feb - cut) / (jan - cut), 3);
  assert.equal(String(data.sales.looks), '3');
  assert.equal(feb / jan, 1.125);
  assert.equal(data.sales.real, 'about 1.1');
  assert.equal(data.sales.cut % 10, 0); // the handle moves in steps of 10 down to 0
});

test('the uneven scale breaks at 50', () => {
  const t = data.scale.ticks;
  const steps = t.slice(1).map((v, i) => v - t[i]);
  assert.deepEqual(steps, [10, 10, 10, 20, 50]);
  assert.equal(t[data.scale.breakAt], 50);
});

test('a picture twice as tall and twice as wide looks 4 times as big', () => {
  assert.equal(data.picture.k ** 2, data.picture.ans);
  assert.equal(data.picture.ans, 4);
});

test('the honest sentence', () => {
  const [jan, feb] = data.sales.vals;
  assert.equal(feb - jan, 8);
  assert.equal(((feb - jan) / jan) * 100, 12.5);
  assert.deepEqual(
    data.claim.options.filter((o) => o.ok).map((o) => o.t),
    ['Sales went up by 8 phones, about 12.5%'],
  );
});

test('the lab reports progress over its six tasks', () => {
  assert.match(html, /var TASKS = \['looks', 'zero', 'real', 'scale', 'picture', 'claim'\];/);
  assert.match(html, /Kit\.progress\(doneCount\(\), TOTAL\)/);
});
