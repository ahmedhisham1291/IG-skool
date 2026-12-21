// The lab "Comparing pie charts" (one topic: angles as shares of 360°, and comparing pie charts
// with different totals).
//   node --test content/year-8/16-interpreting-and-discussing-results/16-4-0a-comparing-pie-charts/lab.test.mjs
// Fails when the lab breaks a lab rule or when any answer the lab accepts is wrong.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { labProblems } from '../../../../tooling/labs/labs.mjs';

const html = readFileSync(new URL('./lab.html', import.meta.url), 'utf8');
const data = new Function(`return ${/Kit\.data\((\{[\s\S]*?\})\);\n/.exec(html)[1]}`)();
const angle = (f, total) => (f / total) * 360;
const number = (a, total) => (a / 360) * total;

test('the lab follows the lab rules', () => {
  assert.deepEqual(labProblems(html), []);
  assert.ok(html.length < 300 * 1024);
});

test('the sports pie: 15 of 60 is 90°, and the angles add to 360°', () => {
  const b = data.build;
  const a = b.parts.map((p) => angle(p.f, b.total));
  assert.deepEqual(a, [90, 144, 72, 54]);
  assert.equal(
    a.reduce((s, x) => s + x, 0),
    360,
  );
  for (const x of a) assert.equal(x % b.snap, 0); // each angle can be reached in steps of 6°
  assert.equal(360 / b.total, b.snap); // one student is 6°
  assert.equal(360 - 90 - 144 - 72, 54);
});

test('reading an angle as a number', () => {
  const r = data.read;
  assert.equal(
    r.parts.reduce((s, p) => s + p.angle, 0),
    360,
  );
  assert.deepEqual(
    r.parts.map((p) => number(p.angle, r.total)),
    [30, 40, 20],
  );
  assert.equal(r.ans, 30);
});

test('the same angle, different numbers; the bigger share, the smaller number', () => {
  const m = data.same;
  assert.deepEqual([number(m.a.angle, m.a.total), number(m.b.angle, m.b.total)], [60, 120]);
  assert.equal(m.ans, 'B');
  const s = data.share;
  assert.deepEqual([number(s.a.angle, s.a.total), number(s.b.angle, s.b.total)], [60, 120]);
  assert.equal(s.more, 'B');
  assert.deepEqual([(s.a.angle / 360) * 100, (s.b.angle / 360) * 100], [30, 20]);
  assert.equal(s.bigger, 'A');
});

test('pie charts are for parts of one whole', () => {
  assert.deepEqual(
    data.when.cards.map((c) => c.pie),
    [true, false, true, false],
  );
});

test('the lab reports progress over its six tasks', () => {
  assert.match(html, /var TASKS = \['build', 'read', 'same', 'more', 'bigger', 'when'\];/);
  assert.match(html, /Kit\.progress\(doneCount\(\), TOTAL\)/);
});
