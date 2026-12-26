// The lab "Simplifying ratios" (one topic: two or three numbers, by the highest common factor or
// in stages). Fails when the lab breaks a lab rule or when any challenge's numbers are wrong.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { labProblems } from '../../../../tooling/labs/labs.mjs';

const html = readFileSync(new URL('./lab.html', import.meta.url), 'utf8');
const data = new Function(`return ${/Kit\.data\((\{[\s\S]*?\})\);\n/.exec(html)[1]}`)();
const all = [...Object.values(data.steps), ...data.practice];
const pack = JSON.parse(readFileSync(new URL('./pack.json', import.meta.url), 'utf8'));

// The biggest number that divides every number, found by trying each one (not the lab's way).
function most(list) {
  let best = 1;
  for (let k = 2; k <= Math.min(...list); k += 1) if (list.every((v) => v % k === 0)) best = k;
  return best;
}
const simplest = (list) => list.map((v) => v / most(list)).join(':');

test('the lab follows the lab rules', () => {
  assert.deepEqual(labProblems(html), []);
  assert.ok(html.length < 300 * 1024);
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<h1>[^<]+<\/h1>/);
});

test('every challenge has the answer it should', () => {
  assert.deepEqual(
    all.map((c) => simplest(c.n)),
    ['2:3', '2:3:5', '4:10:3', '5:7', '4:7', '4:9:7', '6:10:5', '9:5', '3:2'],
  );
});

test('the bags fit on the table, and a wrong start leaves the third kind over', () => {
  for (const c of all) {
    assert.ok(most(c.n) >= 2 && most(c.n) <= data.maxBags, simplest(c.n));
    assert.equal(c.names.length, c.n.length);
    if (!c.start) continue;
    assert.ok(c.n[0] % c.start === 0 && c.n[1] % c.start === 0 && c.n[2] % c.start !== 0);
  }
});

test('a challenge is never a question of the quiz or the exam', () => {
  const stems = pack.questions.map((q) => q.stem_md).join('\n');
  for (const c of all) assert.ok(!stems.includes(`{${c.n.join(':')}}`), c.n.join(':'));
});

test('the lab reports progress over all its challenges', () => {
  assert.match(html, /var TOTAL = STEP_KEYS\.length \+ DATA\.practice\.length;/);
  assert.match(html, /Kit\.progress\(doneCount\(\), TOTAL\)/);
});
