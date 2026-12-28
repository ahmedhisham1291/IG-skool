// The lab "Gold for every tile" (shaded areas in terms of pi).
//   node --test content/year-8/107-shapes-and-measurements/7-2-0b-shaded-areas-in-terms-of-pi/lab.test.mjs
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

const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);
const tileGold = (r) => (2 * r) ** 2 - Math.PI * r ** 2;
const gateGold = (r) => (Math.PI * r ** 2) / 2 - (2 * r * r) / 2;

test('one tile: 900 − 225π = 225(4 − π)', () => {
  const { r, side, square, k } = data.tile;
  assert.deepEqual([2 * r, side ** 2, r ** 2], [side, square, k]);
  close(tileGold(r), k * (4 - Math.PI));
  close(tileGold(data.pull.ask), data.pull.k * (4 - Math.PI));
});

test('practice: 1600, 200, 3600 and 64(π − 2)', () => {
  const { tile, gate, slip, pick } = data.practice;
  close(tileGold(tile.r), tile.k * (4 - Math.PI));
  close(gateGold(gate.r), gate.k * (Math.PI - 2));
  assert.equal((2 * slip.r) ** 2, slip.square);
  close(pick.k * Math.PI - pick.tri, pick.k * (Math.PI - 2));
});

test('the cat: whole numbers, and never the wrong 7 of the browser test', () => {
  for (const r of data.cat.r) {
    close(gateGold(r), (r * r * (Math.PI - 2)) / 2);
    assert.ok(Number.isInteger((r * r) / 2) && ![r * r, (r * r) / 2].includes(7));
  }
});
