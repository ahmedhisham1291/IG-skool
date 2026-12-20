// The lab "Multiplying decimals" (one topic: multiply decimals and place the point by counting
// decimal places, checked by an estimate).
//   node --test pilots/labs/4-2-multiplying-decimals/lab.test.mjs
// Fails when the lab breaks a lab rule or when any challenge's numbers are wrong.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { labProblems } from '../../../../tooling/labs/labs.mjs';

// The built page (node tooling/labs/kit.mjs writes it from lab.src.html and the kit).
const html = readFileSync(new URL('./lab.html', import.meta.url), 'utf8');
// The lab's numbers: the object literal given to Kit.data in its script, read without running it.
const data = new Function(`return ${/Kit\.data\((\{[\s\S]*?\})\);\n/.exec(html)[1]}`)();

/** Exact: a decimal as whole digits and places; the answer and the one-figure estimate. */
const dec = (t) => ({ n: Number(t.replace('.', '')), d: (t.split('.')[1] ?? '').length });
const oneFigure = ({ n, d }) => {
  const unit = 10 ** (String(n).length - 1);
  const low = Math.floor(n / unit) * unit;
  return (n - low >= low + unit - n ? low + unit : low) / 10 ** d;
};
const solve = ({ a, b }) => {
  const x = dec(a);
  const y = dec(b);
  return {
    whole: x.n * y.n,
    places: x.d + y.d,
    answer: (x.n * y.n) / 10 ** (x.d + y.d),
    estimate: Math.round(oneFigure(x) * oneFigure(y) * 1e6) / 1e6,
  };
};

test('the lab follows the lab rules', () => {
  assert.deepEqual(labProblems(html), []);
  assert.ok(html.length < 300 * 1024);
  assert.match(html, /<html lang="en">/);
});

test('the answers and estimates are the video lesson facts', () => {
  // pilots/multiplying-decimals-rich/script.md: 34 × 2.5 = 85 (about 90); 18.5 × 2.3 = 42.55 (about
  // 40, Omar's 425.5 has 1 place); 6.3 × 3.4 = 21.42 (about 18); 4 × 3 = 12 and 0.4 × 0.3 = 0.12.
  const facts = (c) => [solve(c).answer, solve(c).estimate];
  assert.deepEqual(facts(data.steps.cloth), [85, 90]);
  assert.deepEqual(facts(data.steps.mistake), [42.55, 40]);
  assert.equal(solve(data.steps.mistake).whole / 10 ** data.steps.mistake.omar, 425.5);
  assert.deepEqual(data.practice.map(facts), [
    [21.42, 18],
    [0.128, 0.12],
    [2.88, 3],
    [3.3, 3],
  ]);
  assert.equal(solve({ a: data.slide.next[0], b: data.slide.next[1] }).answer, 0.012);
  assert.equal(Number(data.slide.a) * Number(data.slide.b), 12);
});

test('every challenge fits the board, and its estimate is a fair check', () => {
  const free = data.free.prices.flatMap((a) => data.free.amounts.map((b) => ({ a, b })));
  for (const c of [data.steps.cloth, data.steps.mistake, ...data.practice, ...free]) {
    const s = solve(c);
    assert.ok(String(s.whole).length <= 4 && s.places <= 3, JSON.stringify(c));
    const ratio = s.answer / s.estimate;
    assert.ok(ratio > 0.5 && ratio < 2, JSON.stringify(c));
  }
});

test('the lab reports progress over all its challenges', () => {
  assert.match(html, /var TOTAL = STEPS\.length \+ DATA\.practice\.length;/);
  assert.match(html, /Kit\.progress\(doneCount\(\), TOTAL\)/);
});
