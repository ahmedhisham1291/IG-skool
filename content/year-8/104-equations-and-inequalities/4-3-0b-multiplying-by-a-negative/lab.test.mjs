// The lab "Multiplying by a negative": every answer is worked out again here (docs/adr/0156).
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
  'work 2': range,
  'work 3': range,
  'practice 4': range,
  'practice 5': range,
  'practice 6': range,
  'practice 8': (t) => /^−/.test(t),
  'practice 9': (q) => {
    assert.ok(sameRange('5*x* − 9 > 2*x* + 3', filled(q)[0], 'x'));
    return slotsOf(q);
  },
  // The choices in words, read and decided one by one.
  'work 1': '*x* ≥ −7',
  'practice 1': '*x* > −4',
  'practice 2': '*x* ≤ 5',
  'practice 3': '*x* ≤ −7',
  'practice 7': '*x* > −10',
  'practice 10': '*x* < −5',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.flip) {
    let pair = [t.a, t.b];
    assert.ok(
      t.q.includes(`${pair[0]} ${pair[0] < pair[1] ? '<' : '>'} ${pair[1]}`.replaceAll('-', '−')),
      t.q,
    );
    let turned = 0;
    for (const [words, kind, n] of t.ops) {
      const next = pair.map((v) => (kind === 'add' ? v + n : v * n));
      if (next[0] < next[1] !== pair[0] < pair[1]) turned += 1;
      assert.equal(kind === 'by' && n < 0, next[0] < next[1] !== pair[0] < pair[1], words);
      for (const v of next) assert.ok(Math.abs(v) <= 10, `${t.q} ${v}`);
      pair = next;
    }
    assert.equal(turned, 1);
  }
  for (const t of data.ray) {
    const eq = /^Solve (.+?)\. /.exec(t.q)[1];
    assert.ok(sameRange(eq, lineSays({ rays: [t.want] }, 'x'), 'x'), t.q);
  }
  for (const q of [data.work[0], ...data.practice.slice(0, 3), data.practice[6]]) options(q);
  options(data.practice[9], '−2*x* > 10');
});
