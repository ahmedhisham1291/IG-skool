// The lab "Volume of any prism" (one topic: area of cross-section times length).
// Fails when the lab breaks a lab rule or when any order cannot be cut exactly.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { labProblems } from '../../../../tooling/labs/labs.mjs';

const html = readFileSync(new URL('./lab.html', import.meta.url), 'utf8');
const data = new Function(`return ${/Kit\.data\((\{[\s\S]*?\})\);\n/.exec(html)[1]}`)();
const areas = {
  rectangle: (c) => c.a * c.h,
  triangle: (c) => (c.a * c.h) / 2,
  trapezium: (c) => ((c.a + c.b) / 2) * c.h,
};
const areaOf = (c) => areas[c.kind](c);

test('the lab follows the lab rules', () => {
  assert.deepEqual(labProblems(html), []);
  assert.ok(html.length < 300 * 1024);
  assert.match(html, /<html lang="en">/);
});

test('the steps are the video lesson facts', () => {
  // The fudge block: parallel sides 4 cm and 10 cm, 5 cm apart, 12 cm long: 35 cm², 420 cm³.
  assert.equal(areaOf(data.steps.knife), 35);
  assert.equal(areaOf(data.steps.count) * data.steps.count.long, 420);
  // The order: 600 cm³ at 40 cm² is 15 cm.
  assert.equal(data.steps.order.order / areaOf(data.steps.order), 15);
});

test('every order is a whole number of centimetres inside the block', () => {
  const cuts = data.practice.filter((c) => !c.widen);
  assert.deepEqual(
    cuts.map((c) => c.order / areaOf(c)),
    [7, 9, 8],
  );
  for (const c of [data.steps.order, ...cuts]) assert.ok(c.order / areaOf(c) < c.long, c.kind);
  const tray = data.practice.find((c) => c.widen);
  const width = tray.order / tray.long / tray.h;
  assert.equal(width, 5);
  assert.ok(width <= tray.maxA && width !== tray.a);
  for (const c of data.free) assert.ok(Number.isInteger(areaOf(c)), c.kind);
});

test('the area written out for every end is the area that the lab uses', () => {
  const take = (name) => new RegExp(`function ${name}\\([\\s\\S]*?\\n        \\}`).exec(html)[0];
  const endWork = new Function(`${take('area')}\n${take('endWork')}\nreturn endWork;`)();
  for (const c of [...Object.values(data.steps), ...data.practice, ...data.free]) {
    const [, sum, shown] = /^Area = (.*) = ([\d.]+) cm²$/.exec(endWork(c));
    const [half, ...rest] = sum.startsWith('½ × ') ? [0.5, sum.slice(4)] : [1, sum];
    const factors = rest[0].split(' × ').map((f) =>
      f
        .replace(/[()]/g, '')
        .split(' + ')
        .reduce((a, n) => a + Number(n), 0),
    );
    assert.equal(factors[0] * factors[1] * half, Number(shown), endWork(c));
    assert.equal(Number(shown), areaOf(c));
  }
});

test('the lab reports progress over all its challenges', () => {
  assert.match(html, /var TOTAL = 3 \+ DATA\.practice\.length;/);
  assert.match(html, /Kit\.progress\(doneCount\(\), TOTAL\)/);
});
