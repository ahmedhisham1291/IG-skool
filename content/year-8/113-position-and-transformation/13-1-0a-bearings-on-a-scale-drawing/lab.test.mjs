// The lab "Bearings on a scale drawing": the note, the compass and the pencil line.
//   node --test content/year-8/113-position-and-transformation/13-1-0a-bearings-on-a-scale-drawing/lab.test.mjs
// Fails when the lab breaks a lab rule (tooling/labs) or when any challenge's numbers are wrong.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { labParts, labProblems } from '../../../../tooling/labs/labs.mjs';

const html = readFileSync(new URL('./lab.html', import.meta.url), 'utf8');
const data = new Function(`return ${/Kit\.data\((\{[\s\S]*?\})\);\n/.exec(html)[1]}`)();
const all = [...Object.values(data.steps), ...data.practice];

test('the lab follows the lab rules', () => {
  assert.deepEqual(labProblems(html), []);
  assert.ok(html.length < 300 * 1024);
  assert.match(html, /<html lang="en">/);
});

// A quote in a sentence once stopped the whole page: the numbers were right and nothing was drawn.
test('the code of the page parses', () => {
  const { code } = labParts(html);
  assert.ok(code.includes('Kit.data('));
  assert.doesNotThrow(() => new Function(code));
});

test('every line can be drawn exactly: half centimetres and 5 degree steps', () => {
  for (const c of all)
    for (const [distance, bearing] of c.legs) {
      assert.equal((distance / c.per) % 0.5, 0, JSON.stringify(c));
      assert.ok(distance / c.per >= 1 && distance / c.per <= 18);
      assert.ok(bearing > 0 && bearing < 360 && bearing % 5 === 0);
    }
});

test('a ratio scale agrees with what 1 cm represents', () => {
  const ratios = all.filter((c) => c.ratio);
  assert.equal(ratios.length, 2);
  for (const c of ratios) {
    assert.equal(c.unit, 'km');
    assert.equal(c.ratio / 100 / 1000, c.per);
  }
});

test('the numbers are the lesson facts', () => {
  const cm = (c) => c.legs.map(([d]) => d / c.per);
  assert.deepEqual(cm(data.steps.one), [9]);
  assert.deepEqual(cm(data.steps.north), [12, 8]);
  assert.deepEqual(cm(data.steps.ratio), [7]);
  assert.deepEqual(data.practice.map(cm), [[8], [6, 9], [7, 6], [8, 6, 10]]);
  // Omar's mistake: the second bearing turned from the first line, 70 + 130, not from north.
  const [[, first], [, second]] = data.steps.north.legs;
  assert.equal(data.steps.north.wrong, first + second);
});

test('the lab reports progress over all its challenges', () => {
  assert.match(html, /var TOTAL = STEP_KEYS\.length \+ DATA\.practice\.length;/);
  assert.match(html, /Kit\.progress\(Object\.keys\(S\.done\)\.length, TOTAL\)/);
});
