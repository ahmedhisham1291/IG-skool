// The lab "Recap: Sequences with squares and cubes": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { asFraction } from '../../../../tooling/labs/fraction-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const steps = (t) => t.slice(1).map((x, i) => x - t[i]);
const same = (t) => new Set(t).size === 1;
const kind = (t) => {
  if (same(steps(t))) return 'Linear';
  return same(steps(steps(t))) ? 'Quadratic' : 'Neither';
};
const list = (text) => text.split(', ').map((x) => Number(x.replace('−', '-')));
/** What is added to every square number in this sequence. */
const more = (t) => {
  const rest = t.map((x, i) => x - (i + 1) ** 2);
  assert.ok(same(rest));
  return rest[0];
};

const hand = {
  'work 1': [161 - 17, Math.sqrt(161 - 17)],
  'work 2': 'No: *n*² = 66, and 66 is not a square number',
  'work 3': asFraction('[[12/9]] − 1'),
  'practice 1': (q) => [more(list(q.eq))],
  'practice 2': (q) => [-more(list(q.eq))],
  'practice 3': [2 * 6 ** 2],
  'practice 4': [5 ** 3 - 1],
  'practice 5': (o) => kind(list(o)) === 'Quadratic',
  'practice 6': (q) => [5 ** 2 + more(list(q.eq))],
  'practice 7': [Math.round(Math.cbrt(200 + 16))],
  'practice 8': 'For *n* = 1 his rule gives 15',
  'practice 9': [Array.from({ length: 30 }, (_, i) => i).find((n) => n / 6 > 2)],
  'practice 10': [9 ** 2],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.jump) assert.equal(t.kinds.find((k) => !k[1])[0], kind(t.list), t.q);
  for (const t of data.fit) {
    t.list.forEach((x, i) => assert.equal((i + 1) ** t.p.want + t.b.want, x, t.q));
    for (const v of [t.p, t.b]) assert.ok(v.want >= v.from && v.want <= v.to, t.q);
  }
  assert.ok(!Number.isInteger(Math.sqrt(66)) && 8 ** 2 - 6 === 58 && 9 ** 2 - 6 === 75);
  assert.equal(more([14, 17, 22, 29]), 13);
});
