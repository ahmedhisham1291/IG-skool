// The lab "The boat yard" (easy order, estimates and units for a trapezium).
//   node --test content/year-8/15-distance-area-and-volume/15-2-0c-trapezium-easy-order-estimates-and-units/lab.test.mjs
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
const near = (x, y) => assert.ok(Math.abs(x - y) < 1e-9, `${x} ${y}`);

test('step 1: 34, 21 and 13.5, and the even number is the easy one', () => {
  for (const { a, b, h, easy, area: right } of data.halve) {
    assert.equal(area(a, b, h), right);
    assert.equal(easy, (a + b) % 2 === 0 ? 's' : h % 2 === 0 ? 'h' : 'n');
  }
});

test('step 2: about 25, exactly 24.24', () => {
  const { nums, round, about, exact, twice, small } = data.guess;
  nums.forEach((n, i) => assert.equal(Number(n.toPrecision(1)), round[i]));
  assert.equal(area(...round), about);
  near(area(...nums), exact);
  near(2 * exact, twice);
  near(exact / 10, small);
});

test('step 3: 30 and not 300', () => {
  const { a, b, mm, h, area: right, wrong } = data.units;
  assert.equal(mm / 10, h);
  assert.equal(area(a, b, h), right);
  assert.equal(area(a, b, mm), wrong);
});

test('practice: 15.405, 35, 10, and halving twice is wrong', () => {
  const { sail, flag, two, once } = data.practice;
  near(area(sail.a, sail.b, sail.h), sail.exact);
  const guess = area(...[sail.a, sail.b, sail.h].map((n) => Number(n.toPrecision(1))));
  assert.equal(guess, sail.about);
  for (const other of [sail.twice, sail.other])
    assert.ok(Math.abs(other - guess) > 10 * Math.abs(sail.exact - guess));
  assert.equal(area(flag.mm / 10, flag.b, flag.h), flag.area);
  assert.equal((two.base * two.mm) / 10 - area(two.a, two.b, two.h), two.diff);
  assert.equal(area(once.a, once.b, once.h), once.area);
  assert.equal(((once.a + once.b) / 2) * (once.h / 2), once.wrong);
});

test('the sea: more pieces than waves', () => {
  assert.ok(data.sea.waves < data.sea.rounds && data.sea.least > 1);
});
