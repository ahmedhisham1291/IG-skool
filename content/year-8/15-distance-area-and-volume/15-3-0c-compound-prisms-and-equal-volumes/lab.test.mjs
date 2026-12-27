// The lab "The juice stand" (compound prisms, the same volume, whole cubes).
//   node --test content/year-8/15-distance-area-and-volume/15-3-0c-compound-prisms-and-equal-volumes/lab.test.mjs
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

const volume = (w, h, t, l) => (w * h + 0.5 * w * t) * l;
const wedge = (b, h, l) => 0.5 * b * h * l;

test('the three steps: 300, 60 and the same 60', () => {
  const { cut, front, same } = data;
  assert.equal(cut.w * cut.h * cut.l, cut.body);
  assert.equal(wedge(cut.w, cut.t, cut.l), cut.roof);
  assert.equal(volume(cut.w, cut.h, cut.t, cut.l), cut.total);
  assert.equal((front.a * front.h + 0.5 * front.b * front.h) * front.l, front.total);
  assert.equal(wedge(same.b, same.h, same.l), same.v);
  assert.equal(wedge(same.b, same.h2, same.l2), same.v);
});

test('practice: 200 and not the box, A, 3 whole cubes, 88 and not 128', () => {
  const { roof, pick, cubes, slip } = data.practice;
  assert.equal(volume(roof.w, roof.h, roof.t, roof.l), roof.total);
  assert.ok(roof.box > roof.total);
  assert.equal(wedge(...pick.yes.slice(0, 3)), wedge(...pick.first.slice(0, 3)));
  assert.notEqual(wedge(...pick.no.slice(0, 3)), wedge(...pick.first.slice(0, 3)));
  assert.ok(cubes.n * cubes.e ** 3 <= cubes.v && (cubes.n + 1) * cubes.e ** 3 > cubes.v);
  assert.equal(volume(slip.w, slip.h, slip.t, slip.l), slip.total);
  assert.equal((slip.w * slip.h + slip.w * slip.t) * slip.l, slip.wrong);
});

test('the stand: every carton has a whole volume of at most four digits', () => {
  const { w, least, most } = data.stand;
  for (const a of w)
    for (let h = least; h <= most; h += 1)
      for (let t = least; t <= most; t += 1) {
        const v = volume(a, h, t, 10);
        assert.ok(Number.isInteger(v) && v < 10000);
      }
});
