// The lab "Two make one" (area of a trapezium).
//   node --test content/year-8/15-distance-area-and-volume/15-2-0b-area-of-a-trapezium/lab.test.mjs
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

test('the lab reports progress over its seven tasks', () => {
  assert.match(html, /var TOTAL = STEPS\.length \+ 4;/);
  assert.match(html, /Kit\.progress\(Object\.keys\(S\.done\)\.length, TOTAL\)/);
});

const area = (a, b, h) => 0.5 * (a + b) * h;

test('the three steps: 18, 30 and 56', () => {
  const { join, sides, lines } = data;
  assert.equal(join.a + join.b, join.base);
  assert.equal(join.base * join.h, join.both);
  assert.equal(area(join.a, join.b, join.h), join.one);
  assert.equal(area(sides.a, sides.b, sides.h), sides.area);
  assert.equal(Math.hypot(sides.b - sides.a, sides.h), sides.slope);
  assert.equal(area(lines.a, lines.b, lines.h), lines.area);
});

test('practice: 30, 16.5, 27.5 and not 60, 39', () => {
  const { plain, half, slip, pair } = data.practice;
  for (const r of [plain, half, slip]) assert.equal(area(r.a, r.b, r.h), r.area);
  assert.equal(0.5 * slip.a * slip.b * slip.h, slip.wrong);
  assert.ok(slip.wrong > slip.b * slip.h && slip.area < slip.b * slip.h);
  assert.equal((pair.base * pair.h) / 2, pair.one);
});

test('the show: every stage can exist and has a whole area', () => {
  for (const [d, h, slope] of data.show.shapes) {
    assert.equal(Math.hypot(d, h), slope);
    for (let a = data.show.least; a <= data.show.most; a += 1)
      assert.ok(Number.isInteger(area(a, a + d, h)), `${a} ${d} ${h}`);
  }
});
