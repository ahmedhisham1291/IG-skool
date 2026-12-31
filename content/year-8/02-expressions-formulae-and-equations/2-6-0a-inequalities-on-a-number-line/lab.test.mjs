// The lab "Inequalities on a number line": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc, holdsAt, lineSays, sameRange } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

/** The first whole number up to `to` that fits. */
const first = (to, fits) => {
  for (let n = -50; n <= to; n += 1) if (fits(n)) return n;
  return undefined;
};

const hand = {
  'practice 2': (t) => calc(t) >= -2,
  'practice 3': [first(8, (n) => n > 7)],
  'practice 4': [-4],
  // The choices in words, read and decided one by one.
  'read 1': '*x* ≤ 4',
  'read 2': '*x* > −6',
  'read 3': '≥ 12',
  'practice 1': '*x* < 27',
  'practice 5': '*p* ≤ 8',
  'practice 6': '*a* > 12',
  'practice 7': '*x* ≥ 6',
  'practice 8': 'The circle',
  'practice 9': '*x* ≥ 1.5',
  'practice 10': '−8 < −5',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const reads = (q) =>
    q.options.forEach((o, i) =>
      assert.equal(sameRange(o, lineSays(q.pic[1], 'x'), 'x'), i === q.a, `${q.q} ${o}`),
    );
  for (const t of data.rays) {
    const [, says] = /^Show (.+?)\.(?: |$)/.exec(t.q);
    assert.ok(sameRange(says, lineSays({ rays: [t.want] }, t.letter), t.letter), t.q);
    assert.notDeepEqual(t.start, t.want);
    assert.ok(t.want.at > t.from && t.want.at < t.to);
  }
  for (const q of [data.read[0], data.read[1], data.practice[0], data.practice[8]]) reads(q);
  assert.ok(holdsAt('*x* < −3', { x: -4 }) && !holdsAt('*x* < −3', { x: -3 }));
  const turn = data.practice[6];
  turn.options.forEach((o, i) => assert.equal(sameRange(o, '6 ≤ *x*', 'x'), i === turn.a));
  data.practice[9].options.forEach((o, i) => assert.equal(holdsAt(o), i === data.practice[9].a));
});
