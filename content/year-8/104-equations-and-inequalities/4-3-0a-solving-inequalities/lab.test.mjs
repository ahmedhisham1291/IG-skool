// The lab "Solving inequalities": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';
import { filled, lineSays, sameRange } from '../../../../tooling/labs/algebra-check.mjs';

const slotsOf = (q) => q.parts.filter((p) => typeof p === 'number');
const said = (q) => /^Solve (.+?)(?: without .+?)?\.(?: |$)/.exec(q.q)[1];
/** Every line that is filled in says the same as the inequality of the question. */
const range = (q) => {
  for (const l of filled(q)) assert.ok(sameRange(said(q), l, 'x'), `${q.q}: ${l}`);
  return slotsOf(q);
};
/** Only the right option says the same as the inequality of the question. */
const options = (q, eq = said(q)) =>
  q.options.forEach((o, i) =>
    assert.equal(o.includes('*') && sameRange(eq, o, 'x'), i === q.a, `${q.q}: ${o}`),
  );

const hand = {
  'work 1': range,
  'work 2': range,
  'work 3': [Math.ceil(7.3), -2 - 1],
  'practice 1': range,
  'practice 2': range,
  'practice 3': range,
  'practice 5': range,
  'practice 6': (q) => {
    const [a, b] = filled(q);
    assert.ok(sameRange('*x* + *x* + 2 + *x* + 3 ≥ 41', a, 'x') && sameRange(a, b, 'x'));
    return slotsOf(q);
  },
  'practice 7': range,
  'practice 8': (q) => {
    const [a, b] = filled(q);
    assert.ok(sameRange('*a* + (*a* + 5) + 2(*a* + 5) < 80', a, 'a') && sameRange(a, b, 'a'));
    return slotsOf(q);
  },
  // The choices in words, read and decided one by one.
  'practice 4': '2*x* + 5 > 1',
  'practice 9': '*N* < 5',
  'practice 10': '*x* < 4',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.ray) {
    const eq = /^Solve (.+?)\. /.exec(t.q)[1];
    assert.ok(sameRange(eq, lineSays({ rays: [t.want] }, 'x'), 'x'), t.q);
    assert.notDeepEqual(t.start, t.want);
  }
  options(data.practice[3], lineSays(data.practice[3].pic[1], 'x'));
  options(data.practice[9], '3(*x* + 2) < 2*x* + 10');
});
