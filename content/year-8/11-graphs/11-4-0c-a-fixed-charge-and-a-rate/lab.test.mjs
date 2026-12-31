// The lab "A fixed charge and a rate": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';
import { at, meet, pieces, read, rules, through } from '../../../../tooling/labs/graph-check.mjs';

/** The first line that is drawn in the picture of a question. */
const drawn = (q, i = 0) => q.pic[1].lines[i];

const hand = {
  'work 1': (q) => [read(drawn(q), 0), read(drawn(q), 1) - read(drawn(q), 0)],
  'work 2': () => {
    const { m, c } = through([2, 50], [5, 95]);
    return [m, c];
  },
  'practice 1': (q) => [drawn(q).m, drawn(q).c],
  'practice 3': (q) => [meet(drawn(q), drawn(q, 1))[0], drawn(q, 1).c, drawn(q, 1).m],
  'practice 5': [40 * 2.5],
  'practice 6': (q) => [read(drawn(q), 0), -pieces(drawn(q))[0][2], drawn(q).pts[1][0]],
  'practice 7': meet({ m: 4, c: 10 }, { m: 2, c: 22 }),
  'practice 8': (q) => [read(drawn(q), 1), read(drawn(q), 5), pieces(drawn(q))[1][2]],
  'practice 10': () => {
    const { m, c } = through([1, 35], [2, 50]);
    assert.equal(at({ m, c }, 3), 65);
    return [m, c];
  },
  // The choices in words, read and decided one by one.
  'practice 2': '0 inches are 0 centimetres',
  'practice 4': 'A',
  'practice 9': 'The charge for each hour',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const GOAL = [
    { m: 10, c: 20 },
    { m: -10, c: 80 },
    { m: (60 - 15) / 3, c: 15 },
  ];
  data.line.forEach((t, i) => {
    assert.deepEqual({ m: t.want[0], c: t.want[1] }, GOAL[i], t.q);
    t.want.forEach((v, k) => assert.ok(Number.isInteger((v - t.from[k]) / t.by[k])));
  });
  assert.deepEqual(rules(data.line[0].ok)[0], GOAL[0]);
  const [same, more] = data.ride;
  assert.equal(meet(...same.graph.lines)[0], same.want);
  assert.equal(at(more.graph.lines[1], more.want) - at(more.graph.lines[0], more.want), 20);
  // 45 people: A is cheaper.
  assert.ok(at({ m: 2, c: 100 }, 45) < at({ m: 4, c: 40 }, 45));
});
