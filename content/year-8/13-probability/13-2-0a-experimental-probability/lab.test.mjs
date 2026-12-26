// The lab "The dice detective" (one topic: experimental against theoretical probability).
//   node --test content/year-8/13-probability/13-2-0a-experimental-probability/lab.test.mjs
// Fails when the lab breaks a lab rule (tooling/labs) or when a fixed result is wrong.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { labProblems } from '../../../../tooling/labs/labs.mjs';

const html = readFileSync(new URL('./lab.html', import.meta.url), 'utf8');
const data = new Function(`return ${/Kit\.data\((\{[\s\S]*?\})\);\n/.exec(html)[1]}`)();
const sum = (a) => a.reduce((s, v) => s + v, 0);
const [even, rows, six, spinner, biased] = data.practice;

test('the lab follows the lab rules', () => {
  assert.deepEqual(labProblems(html), []);
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<h1>[^<]+<\/h1>/);
});

test('the marker cases: totals, frequencies and theory', () => {
  const f = even.rows[0].slice(1);
  assert.equal(sum(f), 200);
  assert.deepEqual(even.parts[0].hits, [f[1], f[3], f[5]]);
  assert.equal(sum(even.parts[0].hits) / 200, 0.54);
  const heads = rows.rows.map((r) => r.filter((x) => x === 'H').length);
  assert.deepEqual(heads, [7, 4]);
  assert.deepEqual(rows.parts[1].hits, heads);
  assert.deepEqual(six.parts[0].of, six.rows[0].slice(1));
  assert.deepEqual(six.parts[0].hits, six.rows[1].slice(1));
  assert.equal(sum(six.parts[0].hits) / sum(six.parts[0].of), 0.67);
  assert.equal((1 - (5 / 6) ** 6).toFixed(3), String(six.theory));
});

test('the judging cases: the numbers the reasons quote', () => {
  for (const [, a, b, c] of data.steps.made.rows) assert.equal(a + b + c, 100);
  const far = data.steps.made.rows.filter(([, , , c]) => Math.abs(c / 100 - 0.5) > 0.1);
  assert.deepEqual(
    far.map(([n]) => n),
    ['Layla'],
  );
  assert.equal(data.steps.made.choices.find((c) => c[1])[0], "Layla's");
  assert.equal(spinner.rows[0][1] / spinner.rows[0][0], 0.45);
  assert.equal(spinner.rows[1][1] / spinner.rows[1][0], 0.305);
  const f = biased.rows[0].slice(1);
  assert.equal(sum(f), 600);
  assert.equal((f[5] / 600).toFixed(3), '0.232');
  assert.equal((f[4] / 600).toFixed(3), '0.102');
  for (const c of [data.steps.made, spinner, biased])
    assert.equal(c.choices.filter((x) => x[1]).length, 1);
});

test('the throws are really random, and the words stay careful', () => {
  assert.match(html, /return 1 \+ Math\.floor\(Math\.random\(\) \* 6\);/);
  assert.match(html, /usually settles near/);
  assert.doesNotMatch(html, /always settles/);
  assert.match(html, /Kit\.progress\(doneCount\(\), TOTAL\)/);
});
