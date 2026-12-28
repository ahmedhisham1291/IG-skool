// The lab "Foil for the robot" (areas of compound shapes).
//   node --test content/year-8/107-shapes-and-measurements/7-2-0a-areas-of-compound-shapes/lab.test.mjs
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

const near = (n) => Number(n.toFixed(1));
const disc = (r) => Math.PI * r ** 2;

test('steps 1 to 3: 657.1, 166 and 286.9', () => {
  const { body, arm, plate } = data;
  assert.equal(body.w * body.h, body.A);
  assert.deepEqual(
    [near(disc(body.w / 2) / 2), near(body.A + disc(body.w / 2) / 2)],
    [body.B, body.total],
  );
  assert.equal(arm.w * arm.h - (arm.w - arm.a) * (arm.h - arm.b), arm.total);
  assert.equal(arm.wrong - arm.total, arm.a * arm.b, 'the corner, counted twice');
  assert.deepEqual(
    [near(disc(plate.r)), near(plate.s ** 2 - disc(plate.r))],
    [plate.circle, plate.left],
  );
});

test('practice: 30, 88.3, 274.2, the square needs more', () => {
  const { near: e, ends, face, more } = data.practice;
  assert.equal(e.W * e.H + (3 * (e.H / 2) ** 2) / 2, e.ans);
  assert.equal(near(e.w * e.h + disc(e.h / 2) / 2), 29.8);
  assert.equal(near(ends.w * ends.h + disc(ends.h / 2)), ends.ans);
  assert.equal(near(disc(face.r) - face.w * face.h), face.ans);
  assert.deepEqual(
    [near(more.s ** 2 - disc(more.r)), near(disc(more.R))],
    [more.square, more.disc],
  );
  assert.ok(more.square > more.disc);
});
