// The lab "Graphs with several parts": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';
import { meet, pieces, read, through } from '../../../../tooling/labs/graph-check.mjs';

/** The first line that is drawn in the picture of a question. */
const drawn = (q, i = 0) => q.pic[1].lines[i];
/** Start and end of the flat part of a graph. */
const flat = (line) => pieces(line).find((p) => p[2] === 0);

const hand = {
  'work 1': (q) => {
    const [from, to] = flat(drawn(q));
    return [read(drawn(q), from), to - from];
  },
  'work 3': (q) => {
    const [from, to] = flat(drawn(q));
    return [read(drawn(q), from), to - from, drawn(q).pts.at(-1)[0] - to];
  },
  'practice 1': (q) => {
    const [from, to] = flat(drawn(q));
    return [read(drawn(q), from), to - from, drawn(q).pts.at(-1)[0]];
  },
  'practice 3': (q) => meet(through(...drawn(q).pts), through(...drawn(q, 1).pts)),
  'practice 4': (q) => {
    const [omar, laila] = [drawn(q).pts, drawn(q, 1).pts];
    return [laila[0][0], laila[1][0] - laila[0][0], laila[1][0] - omar[1][0]];
  },
  'practice 5': (q) => [
    drawn(q)
      .pts.slice(1)
      .reduce((t, p, i) => t + Math.abs(p[1] - drawn(q).pts[i][1]), 0),
  ],
  'practice 6': (q) => meet(through(...drawn(q).pts), through(...drawn(q, 1).pts)),
  'practice 7': (q) => pieces(drawn(q)).map((p) => p[2]),
  'practice 10': [20 + 3 * 10],
  // The choices in words, read and decided one by one.
  'work 2': 'From 35 to 50 minutes',
  'practice 2': 'The person comes back towards home',
  'practice 8': 'It is not possible',
  'practice 9': 'It drives at the same speed',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const [walk, two, water] = data.ride.map((t) => t.graph.lines);
  assert.equal(flat(walk[0])[1], data.ride[0].want);
  assert.equal(meet(through(...two[0].pts), through(...two[1].pts))[0], data.ride[1].want);
  assert.equal(flat(water[0])[0], data.ride[2].want);
  // The fastest part is the steepest one.
  const steep = pieces(drawn(data.work[1])).map((p) => Math.abs(p[2]));
  assert.equal(steep.indexOf(Math.max(...steep)), data.work[1].a);
});
