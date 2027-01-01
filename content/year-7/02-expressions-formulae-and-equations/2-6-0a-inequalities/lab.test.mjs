// The lab "Inequalities": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { holdsAt, lineSays, sameRange } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const WHOLE = Array.from({ length: 101 }, (_, i) => i - 50);
const first = (fits) => WHOLE.find(fits);
const last = (fits) => WHOLE.findLast(fits);

const hand = {
  'work 3': [12, 13, 14],
  'practice 3': (t) => Number(t.replace('−', '-')) < 0,
  'practice 4': [last((n) => n < 15)],
  'practice 5': [last((n) => n < -8)],
  'practice 6': [first((n) => n > 3.4)],
  // The choices in words, read and decided one by one.
  'work 1': '*x* is less than 17',
  'practice 7': '−3, −4, −5, …',
  'practice 8': '21, 22, 23, …',
  'practice 9': 'There is none',
  'work 2': '*x* > −4',
  'practice 1': '*p* > −4',
  'practice 2': '*x* < 2.5',
  'practice 10': '*k* > −0.4',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.rays) {
    const [, says] = /^Show (.+?)\.$/.exec(t.q);
    assert.ok(sameRange(says, lineSays({ rays: [t.want] }, t.letter), t.letter), t.q);
    assert.notDeepEqual(t.start, t.want);
    assert.ok(t.want.at > t.from && t.want.at < t.to);
  }
  const p = data.practice;
  for (const [q, says] of [
    [data.work[1], lineSays(data.work[1].pic[1], 'x')],
    [p[1], lineSays(p[1].pic[1], 'x')],
  ])
    q.options.forEach((o, i) => assert.equal(sameRange(o, says, 'x'), i === q.a, `${q.q} ${o}`));
  p[0].options.forEach((o, i) => assert.equal(sameRange(o, '*p* > −4', 'p'), i === p[0].a, o));
  p[9].options.forEach((o, i) =>
    assert.equal(holdsAt(o, { k: 0 }) && !holdsAt(o, { k: -1 }), i === p[9].a, o),
  );
});
