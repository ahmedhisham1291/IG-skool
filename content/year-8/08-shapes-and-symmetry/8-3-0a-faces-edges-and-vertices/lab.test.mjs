// The lab "Faces, edges and vertices": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

/** Faces, vertices and edges, counted ring by ring. */
const counts = ({ kind, n }) =>
  ({
    prism: { F: n + 2, V: n + n, E: n + n + n },
    pyramid: { F: n + 1, V: n + 1, E: n + n },
    house: { F: n + n + 1, V: n + n + 1, E: n + n + n + n },
  })[kind];
const of = (q) => counts(q.pic[1]);

const hand = {
  'work 1': (q) => [of(q).F, of(q).V, of(q).E],
  'work 2': [9 + 14, 9 + 14 - 2],
  'practice 1': (q) => [of(q).F],
  'practice 2': (q) => [of(q).V],
  'practice 3': (q) => [of(q).E],
  'practice 4': (q) => [of(q).V],
  'practice 5': 'A pyramid on a hexagon',
  'practice 6': [2 - 12 + 30],
  'practice 7': 'No: 6 + 7 − 12 is 1',
  'practice 8': [24 / 3, 24 / 3 + 2],
  'practice 9': 'Pyramids',
  'practice 10': (q) => [of(q).F, of(q).E],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const kind of ['prism', 'pyramid', 'house'])
    for (let n = 3; n < 11; n += 1) {
      const { F, V, E } = counts({ kind, n });
      assert.equal(F + V - E, 2);
    }
  for (const t of data.grow) {
    const fit = [3, 4, 5, 6, 7, 8, 9, 10].filter(
      (n) => counts({ kind: t.kind, n })[t.want[0]] === t.want[1],
    );
    assert.ok(fit.length === 1 && fit[0] !== t.n, t.q);
  }
  assert.deepEqual(counts({ kind: 'pyramid', n: 6 }), { F: 7, V: 7, E: 12 });
  for (const t of data.sort) for (const [, group] of t.items) assert.ok(t.groups[group], t.q);
});
