// The lab "Graphs from real life": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';
import { at, back, read, rule } from '../../../../tooling/labs/graph-check.mjs';

/** The x of each box, read from the words before it: "*x* = −2: ". */
const inputs = (q) =>
  q.parts
    .filter((p) => typeof p === 'string' && /= −?[\d.]+: $/.test(p))
    .map((p) => Number(/= (−?[\d.]+): $/.exec(p)[1].replace('−', '-')));
/** The function of a question at each of its x. */
const table = (q) => inputs(q).map((x) => at(rule(q), x));
/** The first line that is drawn in the picture of a question. */
const drawn = (q, i = 0) => q.pic[1].lines[i];

const hand = {
  'work 1': table,
  'practice 1': (q) => [read(drawn(q), 3), back(drawn(q), 140)],
  'practice 2': (q) => [read(drawn(q), 0), -drawn(q).m, back(drawn(q), 30)],
  'practice 3': (q) => {
    assert.equal(Math.round(read(drawn(q), 10)), 22);
    return [(40 / 10) * 22];
  },
  'practice 5': (q) => [drawn(q).m, drawn(q).c],
  'practice 6': [40 + 20 * 2.5],
  'practice 7': (q) => [back(rule(q), 0)],
  'practice 8': (q) => [read(drawn(q), 10), back(drawn(q), 68)],
  'practice 10': (q) => [at(rule(q), 3), back(rule(q), 20)],
  // The choices in words, read and decided one by one.
  'work 2': 'There were 20 dollars at the start',
  'work 3': '20 dollars',
  'practice 4': 'From 0 to 8',
  'practice 9': 'No, the 40 is paid only once',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const GOAL = [24, 70, 12];
  data.ride.forEach((t, i) => {
    assert.equal(back(t.graph.lines[0], GOAL[i]), t.want, t.q);
    assert.equal(t.want % t.by, 0);
    assert.ok(t.q.includes(`${GOAL[i]} `));
  });
});
