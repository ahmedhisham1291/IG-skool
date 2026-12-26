// The lab "The prize wheel" (one topic: complementary events as a slice and the rest of a wheel).
//   node --test content/year-8/13-probability/13-1-0a-complementary-events/lab.test.mjs
// Fails when the lab breaks a lab rule (tooling/labs) or when any challenge's numbers are wrong.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { labProblems } from '../../../../tooling/labs/labs.mjs';

// The built page (node tooling/labs/kit.mjs writes it from lab.src.html and the kit).
const html = readFileSync(new URL('./lab.html', import.meta.url), 'utf8');
// The lab's numbers: the object literal given to Kit.data in its script, read without running it.
const data = new Function(`return ${/Kit\.data\((\{[\s\S]*?\})\);\n/.exec(html)[1]}`)();
const all = [...Object.values(data.steps), ...data.practice];
const size = (c, names) =>
  c.slices.filter(([n]) => names.includes(n)).reduce((s, [, v]) => s + v, 0);

test('the lab follows the lab rules', () => {
  assert.deepEqual(labProblems(html), []);
  assert.ok(html.length < 300 * 1024);
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<h1>[^<]+<\/h1>/);
});

test('every wheel is whole, and the answer is what stays on it', () => {
  for (const c of all) {
    assert.equal(
      c.slices.reduce((s, [, v]) => s + v, 0),
      100,
      c.ask,
    );
    const rest = c.slices.map(([n]) => n).filter((n) => !c.lift.includes(n));
    const answer = 100 - size(c, c.lift);
    assert.equal(size(c, rest), answer);
    assert.equal(c.options.filter((v) => v === answer).length, 1, c.ask);
    assert.equal(new Set(c.options).size, 4);
    // Only slices whose number is shown are taken away, so the kid can work the answer out.
    for (const [n, , shown] of c.slices) if (c.lift.includes(n)) assert.equal(shown, 1);
    // "not A" is everything but A.
    if (c.ask.startsWith('not ')) assert.deepEqual(c.lift, [c.ask.slice(4)]);
  }
});

test('the steps use the lesson facts, the practice uses new ones', () => {
  assert.deepEqual(
    all.map((c) => 100 - size(c, c.lift)),
    [85, 30, 85, 38, 76, 40, 60, 72],
  );
});

test('the lab reports progress over all its challenges', () => {
  assert.match(html, /var TOTAL = STEP_KEYS\.length \+ DATA\.practice\.length;/);
  assert.match(html, /Kit\.progress\(doneCount\(\), TOTAL\)/);
});
