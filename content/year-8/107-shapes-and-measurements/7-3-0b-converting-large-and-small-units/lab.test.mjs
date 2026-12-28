// The lab "The hungry alien" (converting large and small units).
//   node --test content/year-8/107-shapes-and-measurements/7-3-0b-converting-large-and-small-units/lab.test.mjs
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
const power = (unit) => (unit.length === 1 ? 0 : POWER[unit[0]]);
const change = (n, from, to) => Number((n * 10 ** (power(from) - power(to))).toPrecision(12));
const plain = (s) => Number(s.replaceAll(' ', ''));

test('the point: 2.4 Mm is 2 400 000 m and 36 000 µm is 0.036 m', () => {
  for (const d of [data.large, data.small]) {
    assert.equal(change(plain(d.from), d.unit, d.base), plain(d.to));
    assert.equal(d.target - d.start, power(d.unit));
  }
});

test('multiply from a large unit, divide from a small one', () => {
  for (const [from, to, way] of data.sort)
    assert.equal(way, change(1, from, to) > 1 ? 'mul' : 'div');
});

test('practice: 6.5 L, 800 mg, 0.005 m, 15 ns', () => {
  const { cl, kg, slip, ns } = data.practice;
  assert.equal(change(cl.from, 'cL', 'L'), cl.to);
  assert.deepEqual([change(kg.from, 'kg', 'g'), change(kg.from, 'kg', 'mg')], [kg.g, kg.mg]);
  assert.equal(change(slip.from, 'µm', 'm'), plain(slip.to));
  assert.equal(Math.min(...ns), 15);
});

test('every order can be typed (at most 4 digits), and 1 is never right', () => {
  assert.ok(data.orders.length >= data.alien.rounds);
  for (const [n, from, to] of data.orders) {
    const answer = change(n, from, to);
    assert.ok(String(answer).replace('.', '').length <= 4 && answer !== 1);
  }
});
