// The lab "Speed-time graphs": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const points = (q) => q.pic[1].lines[0].pts;
/** The height of a graph with corners at a time. */
const at = (pts, t) => {
  const i = Math.max(
    1,
    pts.findIndex((p) => p[0] >= t),
  );
  const [[t0, v0], [t1, v1]] = [pts[i - 1], pts[i]];
  return v0 + ((t - t0) / (t1 - t0)) * (v1 - v0);
};
const speed = (q, t) => at(points(q), t);

const hand = {
  'work 1': (q) => {
    const p = points(q);
    return [Math.max(...p.map((c) => c[1])), p[2][0] - p[1][0]];
  },
  'work 2': [12 / 4, 12 * 10],
  'work 3': (q) =>
    points(q)
      .slice(1)
      .map(([x, y], i) => (y - points(q)[i][1]) / (x - points(q)[i][0])),
  'practice 1': (q) => [speed(q, 10)],
  'practice 2': (q) => [points(q)[2][0] - points(q)[1][0]],
  'practice 3': 'It moves at 5 m/s all the time',
  'practice 4': 'Distance-time graph: it stands still. Speed-time graph: constant speed.',
  'practice 5': (q) => {
    const [start, top, brake, stop] = points(q).map((p) => p[0]);
    return [stop - brake - (top - start)];
  },
  'practice 6': (q) => [calc('20 × 6') * (points(q)[2][0] - points(q)[1][0] === 6)],
  'practice 7': '0 s to 2 s',
  'practice 8': 'A',
  'practice 9': 'They are equally fast',
  'practice 10': [(18 - 6) / 4],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const kind = (t) =>
    Math.sign(t.graph.lines[0].pts[t.part + 1][1] - t.graph.lines[0].pts[t.part][1]);
  assert.deepEqual(data.phase.map(kind), [1, 0, -1, 0]);
  assert.equal(data.phase[3].graph.lines[0].pts[1][1], 0);
  for (const t of data.phase) assert.equal(t.tiles.filter((x) => !x[1]).length, 1, t.q);
  const [up, brake] = data.ride;
  assert.equal(at(up.graph.lines[0].pts, up.want), 6);
  assert.equal(brake.want, brake.graph.lines[0].pts[2][0]);
  const parts = points(data.practice[6]);
  const rate = parts.slice(1).map((p, i) => Math.abs(p[1] - parts[i][1]) / (p[0] - parts[i][0]));
  assert.deepEqual(rate, [5, 1, 0, 2]);
  const [a, b] = data.practice[8].pic[1].lines;
  assert.equal(at(a.pts, 6), at(b.pts, 6));
});
