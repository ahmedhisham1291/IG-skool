// The lab "The sand wall" (a missing length, area, height or base from a volume).
//   node --test content/year-8/15-distance-area-and-volume/15-3-0b-a-missing-length-from-a-volume/lab.test.mjs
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

test('the three steps: 6 cm long, 5 cm or 3 cm high, 5 cm and not 2.5 cm', () => {
  const { fill, lift, fix } = data;
  assert.equal(volume(fill.b, fill.h, fill.l), fill.v);
  assert.equal(volume(lift.b, lift.h, lift.l), lift.v);
  assert.equal(volume(lift.b2, lift.h2, lift.l), lift.v);
  assert.equal(volume(fix.b, fix.h, fix.l), fix.v);
  assert.equal(volume(fix.b, fix.wrong, fix.l), fix.v / 2);
});

test('practice: 15 square centimetres, 4 cm, 6 m, the high triangle', () => {
  const { area, length, base, fits } = data.practice;
  assert.equal(area.area * area.l, area.v);
  assert.equal(volume(length.b, length.h, length.l), length.v);
  assert.equal(volume(base.b, base.h, base.l), base.v);
  assert.equal(volume(...fits.yes, fits.l), fits.v);
  assert.notEqual(volume(...fits.no, fits.l), fits.v);
});

test('the wave: every wall has whole numbers and only one answer', () => {
  for (const b of data.wave.b)
    for (const h of data.wave.h)
      for (const l of data.wave.l)
        assert.ok(Number.isInteger(volume(b, h, l) / l), `${b} ${h} ${l}`);
  assert.ok(data.wave.waves < data.wave.rounds);
});
