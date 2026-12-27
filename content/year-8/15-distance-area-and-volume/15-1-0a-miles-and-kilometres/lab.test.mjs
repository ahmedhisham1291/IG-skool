// The lab "Miles and kilometres" (groups of 5 miles and 8 km, and the race to the ice cream).
//   node --test content/year-8/15-distance-area-and-volume/15-1-0a-miles-and-kilometres/lab.test.mjs
// Fails when the lab breaks a lab rule or when any answer the lab accepts is wrong.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { labProblems } from '../../../../tooling/labs/labs.mjs';

const html = readFileSync(new URL('./lab.html', import.meta.url), 'utf8');
const data = new Function(`return ${/Kit\.data\((\{[\s\S]*?\})\);\n/.exec(html)[1]}`)();
const km = (miles) => (miles / 5) * 8;
const miles = (n) => (n / 8) * 5;

test('the lab follows the lab rules', () => {
  assert.deepEqual(labProblems(html), []);
  assert.ok(html.length < 300 * 1024);
});

test('the three steps: 30 miles, 88 km and 25 miles', () => {
  const { road, back, stop } = data;
  assert.equal(road.groups * 5, road.miles);
  assert.equal(km(road.miles), road.km);
  assert.equal(back.groups * 8, back.km);
  assert.equal(miles(back.km), back.miles);
  assert.equal(km(stop.miles), stop.km);
  assert.ok(Math.abs(stop.km - stop.miles) > stop.near, 'stopping at 25 km is not accepted');
});

test('practice: 90 miles, the zoo is further, 56 km, 11.2 km', () => {
  const { castle, further, meter, fifths } = data.practice;
  assert.equal(miles(castle.km), castle.miles);
  assert.equal(km(further.miles), further.same);
  assert.ok(further.same > further.km && further.miles < further.km);
  assert.equal(meter.to - meter.from, meter.miles);
  assert.equal(km(meter.miles), meter.km);
  assert.ok(Math.abs(km(fifths.miles) - fifths.km) < 1e-9);
});

test('the race: every sign has a whole answer', () => {
  for (const m of data.race.miles) assert.ok(m % 5 === 0 && Number.isInteger(km(m)), `${m}`);
  for (const k of data.race.km) assert.ok(k % 8 === 0 && Number.isInteger(miles(k)), `${k}`);
  assert.ok(data.race.scoops < data.race.rounds);
});

test('the lab reports progress over its seven tasks', () => {
  assert.match(html, /var TOTAL = STEPS\.length \+ 4;/);
  assert.match(html, /Kit\.progress\(Object\.keys\(S\.done\)\.length, TOTAL\)/);
});
