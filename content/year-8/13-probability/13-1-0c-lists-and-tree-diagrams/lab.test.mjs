// The lab "Every path has its own end" (one topic: lists and tree diagrams of outcomes).
//   node --test content/year-8/13-probability/13-1-0c-lists-and-tree-diagrams/lab.test.mjs
// Fails when the lab breaks a lab rule (tooling/labs) or when a challenge's numbers are wrong: the
// lists are made here again, without the lab's own functions.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { labProblems } from '../../../../tooling/labs/labs.mjs';

const html = readFileSync(new URL('./lab.html', import.meta.url), 'utf8');
const data = new Function(`return ${/Kit\.data\((\{[\s\S]*?\})\);\n/.exec(html)[1]}`)();
const challenges = [...Object.values(data.steps), ...data.practice];

const coins = ([a, b], n) =>
  Array.from({ length: 2 ** n }, (_, i) =>
    [...i.toString(2).padStart(n, '0')].map((x) => (x === '0' ? a : b)).join(''),
  );
const cards = (digits, take) =>
  take === 0
    ? ['']
    : digits.flatMap((d) =>
        cards(
          digits.filter((x) => x !== d),
          take - 1,
        ).map((r) => d + r),
      );
const list = (c) => (c.kind === 'coins' ? coins(c.sides, c.n) : cards(c.digits, c.take));

test('the lab follows the lab rules', () => {
  assert.deepEqual(labProblems(html), []);
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<h1>[^<]+<\/h1>/);
});

test('every challenge has one right answer, counted from its own list', () => {
  const holds = {
    'one of each': (o) => /HT|TH/.test(o),
    '1 head and 2 tails': (o) => ['HTT', 'THT', 'TTH'].includes(o),
    'more than 500': (o) => Number(o) > 500,
    'includes a 9': (o) => o.includes('9'),
    'all the same colour': (o) => ['RRR', 'BBB'].includes(o),
    '3 heads and 1 tail': (o) => ['HHHT', 'HHTH', 'HTHH', 'THHH'].includes(o),
    even: (o) => '24'.includes(o.at(-1)),
    'less than 200': (o) => o.startsWith('1'),
  };
  const counts = challenges.map((c) => {
    const all = list(c);
    assert.equal(new Set(all).size, all.length);
    const right = `${all.filter(holds[c.ask]).length}/${all.length}`;
    const value = (x) => x.split('/')[0] / x.split('/')[1];
    assert.deepEqual(
      c.options.filter((x) => Math.abs(value(x) - value(right)) < 1e-9),
      [right],
      c.ask,
    );
    return right;
  });
  assert.deepEqual(counts, ['2/4', '3/8', '4/6', '6/12', '2/8', '4/16', '6/12', '6/24']);
});

test('the gaps left in a given list are real outcomes', () => {
  for (const c of challenges) for (const m of c.miss ?? []) assert.ok(list(c).includes(m), m);
});

test('the coins of the game are fair, and the lab reports its progress', () => {
  assert.equal([...html.matchAll(/Math\.random\(\) < 0\.5/g)].length, 2);
  assert.match(html, /Kit\.progress\(doneCount\(\), TOTAL\)/);
});
