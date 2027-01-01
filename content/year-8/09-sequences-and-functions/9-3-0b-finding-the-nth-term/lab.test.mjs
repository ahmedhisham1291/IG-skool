// The lab "Finding the nth term": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const round = (x, places = 6) => Math.round(x * 10 ** places) / 10 ** places;
/** The numbers of a sequence as it is written. */
const list = (q) => q.eq.match(/−?[\d.]+/g).map((t) => Number(t.replace('−', '-')));
/** The rule an + b through the first two terms, when all terms fit it. */
const rule = (q) => {
  const t = list(q);
  const a = round(t[1] - t[0]);
  const b = round(t[0] - a);
  t.forEach((x, i) => assert.equal(round(a * (i + 1) + b), x, q.eq));
  return [a, b];
};

const hand = {
  'work 1': rule,
  'work 2': (q) => [rule(q)[0], -rule(q)[1]],
  'practice 1': (q) => [rule(q)[0]],
  'practice 2': rule,
  'practice 3': rule,
  'practice 4': (q) => [rule(q)[0], -rule(q)[1]],
  'practice 5': '6*n* + 4',
  'practice 6': (q) => [rule(q)[0] * 50 + rule(q)[1]],
  'practice 7': rule,
  'practice 8': (q) => [rule(q)[1], -rule(q)[0]],
  'practice 9': [21 - 17, 17 - (21 - 17) * 3],
  'practice 10': 'He added the first term',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.fit) {
    t.list.forEach((x, i) => assert.equal(t.a.want * (i + 1) + t.b.want, x, t.q));
    for (const v of [t.a, t.b]) assert.ok(v.want >= v.from && v.want <= v.to, t.q);
    assert.ok(t.a.start !== t.a.want || t.b.start !== t.b.want, t.q);
  }
});
