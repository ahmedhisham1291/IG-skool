// The lab "The sleeping mummy" (large and small units).
//   node --test content/year-8/107-shapes-and-measurements/7-3-0a-large-and-small-units/lab.test.mjs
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

const POWER = { T: 12, G: 9, M: 6, k: 3, h: 2, c: -2, m: -3, µ: -6, n: -9 };
const power = (unit) => (unit === 't' ? 6 : unit.length === 1 ? 0 : POWER[unit[0]]);

test('every prefix has its letter and its power, and five are asked', () => {
  for (const [letter, e] of Object.values(data.prefix)) assert.equal(POWER[letter], e);
  assert.deepEqual([...data.known, ...data.ask].sort(), Object.keys(data.prefix).sort());
});

test('the journey: each stop is 1000 times the one before', () => {
  data.stops.forEach(([unit, e], i) => {
    assert.equal(power(unit), e);
    if (i) assert.equal(e - data.stops[i - 1][1], 3);
  });
  const { start, first, second, kmInMm, umInM } = data.travel;
  assert.deepEqual(
    [start, first, second].map((i) => data.stops[i][0]),
    ['m', 'Mm', 'µm'],
  );
  assert.equal(10 ** (power('Mm') - power('km')), kmInMm);
  assert.equal(-power('µm'), umInM);
});

test('label and practice: 10⁶ L, 1000 kg, 7 nm is the smallest, 1000 µg', () => {
  assert.equal(data.label.e, power('ML'));
  assert.equal(data.practice.tonne.kg, 10 ** (power('t') - power('kg')));
  assert.equal(data.practice.tonne.power, power('Mg'));
  assert.equal(['Mm', 'cm', 'nm', 'mm'].sort((a, b) => power(a) - power(b))[0], 'nm');
  assert.equal(data.practice.ug, Math.round(10 ** (power('mg') - power('µg'))));
});
