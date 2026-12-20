// The pilot lab "Solving equations" (one topic: two-step equations as a balance).
//   node --test pilots/labs/2-5-solving-equations/lab.test.mjs
// Fails when the lab breaks a lab rule (tooling/labs) or when any challenge's numbers are wrong.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { labProblems } from '../../../../tooling/labs/labs.mjs';

// The built page (node tooling/labs/kit.mjs writes it from lab.src.html and the kit).
const html = readFileSync(new URL('./lab.html', import.meta.url), 'utf8');
// The lab's numbers: the object literal given to Kit.data in its script, read without running it.
const data = new Function(`return ${/Kit\.data\((\{[\s\S]*?\})\);\n/.exec(html)[1]}`)();
const total = (list) => list.reduce((s, v) => s + v, 0);
const answer = (c) =>
  c.kind === 'scale' ? (total(c.right) - c.b) / c.a : (c.out + c.minus) / c.times;

test('the lab follows the lab rules', () => {
  assert.deepEqual(labProblems(html), []);
  assert.ok(html.length < 300 * 1024);
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<h1>[^<]+<\/h1>/);
});

test('every challenge has a whole, positive answer that checks by substitution', () => {
  const all = [...Object.values(data.steps), ...data.practice];
  for (const c of all) {
    const x = answer(c);
    assert.ok(Number.isInteger(x) && x > 0, JSON.stringify(c));
    if (c.kind === 'scale') {
      assert.equal(c.a * x + c.b, total(c.right));
      // The weight to undo is on the right pan too, so "the same off both pans" can be done by hand.
      assert.ok(c.right.includes(c.b));
      assert.ok(c.a >= 2 && c.a <= 6 && c.right.length <= 6);
    } else {
      assert.equal(x * c.times - c.minus, c.out);
    }
  }
});

test('the numbers are the video lesson facts', () => {
  // pilots/equations-rich/script.md: 3x + 4 = 19 gives 5; 4x + 8 = 32 gives 6 (8 and 40 are the
  // mistake); 2x - 5 = 9 gives 7; 5x + 3 = 38 gives 7. 2x + 6 = 14 and 4x + 9 = 37 are new.
  assert.equal(answer(data.steps.balance), 5);
  assert.equal(answer(data.steps.mistake), 6);
  assert.equal(answer(data.steps.machine), 7);
  assert.deepEqual(data.practice.map(answer), [4, 7, 5, 7]);
  // The cat tips the scale by its own weight, and is never part of an equation.
  assert.equal(data.cat, 4);
});

test('the lab reports progress over all its challenges', () => {
  assert.match(html, /var TOTAL = STEP_KEYS\.length \+ DATA\.practice\.length;/);
  assert.match(html, /Kit\.progress\(doneCount\(\), TOTAL\)/);
  assert.match(html, /JSON\.stringify\(\{ type: 'lab-progress', done: done, total: total \}\)/);
});
