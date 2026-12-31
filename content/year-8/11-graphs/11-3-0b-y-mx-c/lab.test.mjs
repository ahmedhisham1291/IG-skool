// The lab "y = mx + c": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';
import { back, rule, rules } from '../../../../tooling/labs/graph-check.mjs';

/** Gradient and height of the line in the question. */
const both = (q) => [rule(q).m, rule(q).c];

const hand = {
  'work 1': both,
  'work 2': both,
  'work 3': [3, 5],
  'practice 1': both,
  'practice 2': both,
  'practice 3': both,
  'practice 5': (t) => rule(t).m === 3,
  'practice 6': (q) => [rule(q).c, back(rule(q), 0)],
  'practice 7': (q) => [rule(q).m],
  'practice 9': both,
  // The choices in words, read and decided one by one.
  'practice 4': '*y* = 2*x* − 3',
  'practice 8': 'C',
  'practice 10': 'Each hour costs 25 dollars',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.line) {
    assert.deepEqual(rules(t.ok)[0], { m: t.want[0], c: t.want[1] }, t.q);
    assert.notDeepEqual(t.from, t.want);
    const by = t.by ?? [1, 1];
    t.want.forEach((v, i) => assert.ok(Number.isInteger((v - t.from[i]) / by[i])));
  }
  assert.equal(data.line[2].more[0].m, data.line[2].want[0]);
  const { m, c } = data.practice[3].pic[1].lines[0];
  data.practice[3].options.forEach((o, i) =>
    assert.equal(rule(o).m === m && rule(o).c === c, i === data.practice[3].a),
  );
  const three = data.practice[7];
  assert.deepEqual(rule(three), {
    m: three.pic[1].lines[three.a].m,
    c: three.pic[1].lines[three.a].c,
  });
});
