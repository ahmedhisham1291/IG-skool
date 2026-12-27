// The lab "The gold pyramid" (surface area of a pyramid).
//   node --test content/year-8/15-distance-area-and-volume/15-4-0b-surface-area-of-a-pyramid/lab.test.mjs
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

const tri = (b, h) => 0.5 * b * h;
const square = (b, f) => b * b + 4 * tri(b, f);

test('steps 1 and 2: 15 cm is on the face, 864 and not 756', () => {
  const { b, up, f, A, B, total, wrong } = data.big;
  assert.equal(Math.hypot(b / 2, up), f);
  assert.deepEqual([b * b, tri(b, f)], [A, B]);
  assert.equal(square(b, f), total);
  assert.equal(square(b, up), wrong);
});

test('step 3: four equal triangles 28, taller sides 43', () => {
  const { b, h, f, face, same, side, total } = data.three;
  assert.equal(tri(b, h), face);
  assert.equal(4 * face, same);
  assert.equal(tri(b, f), side);
  assert.equal(face + 3 * side, total);
});

test('practice: 161, 5 cm, 28, the cube needs more', () => {
  const { base, back, letter, more } = data.practice;
  assert.equal(square(base.b, base.f), base.total);
  assert.equal(4 * tri(base.b, base.f), base.four);
  assert.equal(square(back.b, back.f), back.total);
  assert.equal(square(letter.x, 3 * letter.x), letter.total);
  assert.equal(square(1, 3), letter.k);
  assert.equal(square(more.b, more.f), more.pyramid);
  assert.equal(6 * more.edge ** 2, more.cube);
  assert.ok(more.cube > more.pyramid);
});

test('the mummy: every area is a whole number', () => {
  assert.ok(data.mummy.least > Math.max(...data.mummy.b) / 2, 'every face reaches the point');
  for (const b of data.mummy.b)
    for (let f = data.mummy.least; f <= data.mummy.most; f += 1)
      assert.ok(Number.isInteger(tri(b, f)));
});
