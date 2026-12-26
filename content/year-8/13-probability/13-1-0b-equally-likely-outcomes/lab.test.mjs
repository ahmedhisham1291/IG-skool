// The lab "The camel race" (one topic: equally likely outcomes in a grid or a table).
//   node --test content/year-8/13-probability/13-1-0b-equally-likely-outcomes/lab.test.mjs
// Fails when the lab breaks a lab rule (tooling/labs) or when a challenge's numbers are wrong: the
// counts are worked out here again, without the lab's own functions.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { labProblems } from '../../../../tooling/labs/labs.mjs';

const html = readFileSync(new URL('./lab.html', import.meta.url), 'utf8');
const data = new Function(`return ${/Kit\.data\((\{[\s\S]*?\})\);\n/.exec(html)[1]}`)();

test('the lab follows the lab rules', () => {
  assert.deepEqual(labProblems(html), []);
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<h1>[^<]+<\/h1>/);
});

const pairs = (a, b) => a.flatMap((x) => b.map((y) => [x, y]));
const D6 = [1, 2, 3, 4, 5, 6];
const cases = [
  ['one 4 only', pairs(D6, D6), ([a, b]) => [a, b].filter((x) => x === 4).length === 1, 10],
  ['total of 7', pairs(D6, D6), ([a, b]) => a + b === 7, 6],
  ['total of 6 or less', pairs(D6, D6), ([a, b]) => a + b <= 6, 15],
  ['tail and more than 4', pairs(['T', 'H'], D6), ([a, b]) => a === 'T' && b > 4, 2],
  ['same number', pairs([1, 2, 3, 4, 5], [1, 2, 3]), ([a, b]) => a === b, 3],
  ['product of 6', pairs([1, 2, 3, 4], [1, 2, 3]), ([a, b]) => a * b === 6, 2],
  [
    'prime total',
    pairs(D6.slice(0, 4), D6.slice(0, 4)),
    ([a, b]) => [2, 3, 5, 7].includes(a + b),
    9,
  ],
];

test('every challenge has the counts of its own outcomes', () => {
  const asked = [data.steps.loop, data.steps.totals, ...data.practice];
  assert.deepEqual(
    asked.map((c) => c.ask),
    cases.map(([ask]) => ask),
  );
  asked.forEach((c, i) => {
    const [, all, holds, count] = cases[i];
    assert.equal(c.across[1].length * c.up[1].length, all.length, c.ask);
    assert.equal(all.filter(holds).length, count, c.ask);
  });
});

test('one challenge swaps the two sides, so the labels must be read', () => {
  const swapped = data.practice.filter((c) => c.firstIsUp && c.up[0].startsWith('First'));
  assert.equal(swapped.length, 1);
});

test('the race throws two fair dice, and the lab reports its progress', () => {
  assert.equal([...html.matchAll(/1 \+ Math\.floor\(Math\.random\(\) \* 6\)/g)].length, 2);
  assert.match(html, /Kit\.progress\(doneCount\(\), TOTAL\)/);
});
