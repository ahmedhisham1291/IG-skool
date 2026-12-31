// The lab "Using a function": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';
import { at, back, rule } from '../../../../tooling/labs/graph-check.mjs';

/** The x of each box, read from the words before it: "*x* = −2: ". */
const inputs = (q) =>
  q.parts
    .filter((p) => typeof p === 'string' && /= −?[\d.]+: $/.test(p))
    .map((p) => Number(/= (−?[\d.]+): $/.exec(p)[1].replace('−', '-')));
/** The function of a question at each of its x. */
const table = (q) => inputs(q).map((x) => at(rule(q), x));

const hand = {
  'work 1': (q) => [45 * 6, at(rule(q), 6)],
  'work 2': (q) => [205 - 25, back(rule(q), 205)],
  'work 3': (q) => [20, back(rule(q), 0)],
  'practice 1': table,
  'practice 2': table,
  'practice 3': (q) => [back(rule(q), 43)],
  'practice 4': (q) => [at(rule(q), 5), 2 * at(rule(q), 5), at(rule(q), 10)],
  'practice 5': (q) => [back(rule(q), 6)],
  'practice 6': (q) => [at(rule(q), 9) - at(rule(q), 7)],
  'practice 8': (q) => [back(rule(q), 13)],
  'practice 9': (q) => [back(rule(q), 34)],
  // The choices in words, read and decided one by one.
  'practice 7': '20',
  'practice 10': '(21 − 6) ÷ 3 = 5',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.value) {
    assert.deepEqual(rule(t), { m: t.a, c: t.b });
    const x = back(rule(t), t.want);
    assert.ok(Number.isInteger(x) && x !== t.start, t.q);
    assert.ok(t.ok.endsWith(`= ${String(x).replace('-', '−')}.`), t.ok);
  }
  // The tank: only the last t is impossible.
  const tank = data.practice[6];
  assert.deepEqual(
    tank.options.map((o) => at(rule(tank), Number(o)) < 0),
    [false, false, false, true],
  );
});
