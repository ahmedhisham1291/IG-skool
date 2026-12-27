// The lab "Frequency diagrams: counted data" (one topic: equal classes, one home for every value, bars
// with gaps).
//   node --test content/year-8/16-interpreting-and-discussing-results/16-1-0a-frequency-diagrams/lab.test.mjs
// Fails when the lab breaks a lab rule or when any answer the lab accepts is wrong.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { labProblems } from '../../../../tooling/labs/labs.mjs';

const html = readFileSync(new URL('./lab.html', import.meta.url), 'utf8');
const data = new Function(`return ${/Kit\.data\((\{[\s\S]*?\})\);\n/.exec(html)[1]}`)();
const sum = (l) => l.reduce((s, v) => s + v, 0);
const count = (a, b) => data.socks.filter((v) => v >= a && v <= b).length;

test('the lab follows the lab rules', () => {
  assert.deepEqual(labProblems(html), []);
  assert.ok(html.length < 300 * 1024);
});

test('step 1: fifteen friends, no pile higher than 2, and a tallest class 5 to 9', () => {
  assert.equal(data.socks.length, 15);
  assert.equal(Math.max(...data.socks.map((v) => count(v, v))), 2);
  assert.ok(data.socks.every((v) => v >= 0 && v <= 14));
  assert.deepEqual([count(0, 4), count(5, 9), count(10, 14)], [4, 7, 4]);
  for (const w of data.widths) assert.equal(15 % w, 0);
});

test('step 2: shared ends count 19, the right ends count every friend once', () => {
  const { from, shared, right, wrong } = data.home;
  const total = (ends) => sum(from.map((a, i) => count(a, ends[i])));
  assert.equal(total(shared), wrong);
  assert.equal(wrong, 19);
  assert.equal(total(right), 15);
  assert.deepEqual(right, [4, 9, 14]);
  assert.equal(count(5, 5) + count(10, 10), 19 - 15);
});

test('step 3 and the first two challenges: the jokes on 20 days', () => {
  const { freq, days } = data.jokes;
  assert.equal(sum(freq), days);
  assert.equal(data.practice.sixOrMore, freq[2] + freq[3]);
  assert.equal(data.practice.sixOrMore, 9);
  assert.equal(data.practice.more, freq[1] - freq[3]);
  assert.equal(data.practice.more, 5);
});

test('the claims and the month', () => {
  assert.deepEqual(
    data.practice.claims.map((c) => c.ans),
    ['true', 'false', 'cant'],
  );
  const days = { January: [31], February: [28, 29], March: [31], April: [30] };
  const { freq, options, ans } = data.practice.month;
  assert.deepEqual(
    options.filter((m) => days[m].includes(sum(freq))),
    [ans],
  );
});

test('the lab reports progress over its seven tasks', () => {
  assert.match(html, /var TOTAL = STEPS\.length \+ 4;/);
  assert.match(html, /Kit\.progress\(Object\.keys\(S\.done\)\.length, TOTAL\)/);
});
