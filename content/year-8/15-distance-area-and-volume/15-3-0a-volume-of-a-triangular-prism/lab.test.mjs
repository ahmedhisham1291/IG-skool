// The lab "The cheese shop" (volume of a triangular prism).
//   node --test content/year-8/15-distance-area-and-volume/15-3-0a-volume-of-a-triangular-prism/lab.test.mjs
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

const volume = (b, h, l) => 0.5 * b * h * l;

test('the three steps: 120, 105 and 140 cubic centimetres', () => {
  const { cut, grow, units } = data;
  assert.equal(cut.b * cut.h * cut.l, cut.box);
  assert.equal(volume(cut.b, cut.h, cut.l), cut.half);
  assert.equal(volume(grow.b, grow.h, grow.l), grow.goal);
  assert.equal(volume(units.b, units.h, units.mm / 10), units.v);
  assert.equal(Math.hypot(units.b / 2, units.h).toFixed(1), String(units.slope));
});

test('practice: 120, 6, 108 and not 1080, B has more', () => {
  const { right, ramp, slip, bigger } = data.practice;
  assert.equal(Math.hypot(right.a, right.b), right.c);
  assert.equal(volume(right.a, right.b, right.l), right.v);
  assert.equal(volume(ramp.b, ramp.h, ramp.l), ramp.v);
  assert.equal(volume(slip.b, slip.h, slip.mm / 10), slip.v);
  assert.equal(volume(slip.b, slip.h, slip.mm), slip.wrong);
  for (const [b, h, l, v] of [bigger.p, bigger.q]) assert.equal(volume(b, h, l), v);
  assert.ok(bigger.q[3] > bigger.p[3]);
});

test('the shop: every order has a whole answer of at most four digits', () => {
  for (const b of data.shop.b)
    for (const h of data.shop.h)
      for (const l of data.shop.l) {
        const v = volume(b, h, l);
        assert.ok(Number.isInteger(v) && v < 10000, `${b} ${h} ${l}`);
      }
});
