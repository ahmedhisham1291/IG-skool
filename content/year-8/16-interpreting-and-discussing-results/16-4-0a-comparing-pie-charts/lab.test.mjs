// The lab "Pie charts: proportion and number" (one sector in two circles, angle to number, compare).
//   node --test content/year-8/16-interpreting-and-discussing-results/16-4-0a-comparing-pie-charts/lab.test.mjs
// Fails when the lab breaks a lab rule or when any answer the lab accepts is wrong.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { labProblems } from '../../../../tooling/labs/labs.mjs';

const html = readFileSync(new URL('./lab.html', import.meta.url), 'utf8');
const data = new Function(`return ${/Kit\.data\((\{[\s\S]*?\})\);\n/.exec(html)[1]}`)();
const count = (deg, total) => (deg * total) / 360;

test('the lab follows the lab rules', () => {
  assert.deepEqual(labProblems(html), []);
  assert.ok(html.length < 300 * 1024);
});

test('step 1: every angle gives whole numbers in both clubs, 90 degrees gives 10 and 30', () => {
  const { small, big, snap, start, goal, ans } = data.turn;
  assert.deepEqual([start % snap, goal % snap], [0, 0]);
  for (let d = snap; d < 360; d += snap)
    assert.ok(Number.isInteger(count(d, small)) && Number.isInteger(count(d, big)));
  assert.deepEqual([count(goal, small), count(goal, big)], ans);
});

test('step 2: 72 degrees is a fifth, 40 of 200', () => {
  const { deg, total, part, ans } = data.number;
  assert.equal(deg / 360, part[0] / part[1]);
  assert.equal(count(deg, total), ans);
});

test('step 3: P has the greater proportion, Q the greater number', () => {
  const { P, Q } = data.compare;
  assert.deepEqual([count(P.deg, P.total), count(Q.deg, Q.total)], [P.n, Q.n]);
  assert.ok(P.deg > Q.deg && P.n < Q.n);
});

test('practice: 20 more, three times, the same 30 pounds, a greater sector', () => {
  const { twins, times, pocket, blind } = data.practice;
  assert.deepEqual(
    twins.totals.map((t) => count(twins.deg, t)),
    twins.n,
  );
  assert.equal(twins.n[1] - twins.n[0], twins.ans);
  assert.equal(times.to / times.from, times.ans);
  assert.deepEqual(
    [pocket.was, pocket.now].map((w) => count(w.deg, w.total)),
    [pocket.n, pocket.n],
  );
  assert.ok(blind.P > blind.Q);
});

test('the game: every question has a whole angle, and there are enough of them', () => {
  const { asks, rounds } = data.eye;
  assert.ok(asks.length >= rounds);
  for (const [n, total] of asks) assert.ok(Number.isInteger((n * 360) / total), `${n} of ${total}`);
});

test('the lab reports progress over its seven tasks', () => {
  assert.match(html, /var TOTAL = STEPS\.length \+ 4;/);
  assert.match(html, /Kit\.progress\(Object\.keys\(S\.done\)\.length, TOTAL\)/);
});
