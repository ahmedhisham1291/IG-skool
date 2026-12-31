// The lab "Gradient": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';
import { at, gradient, points, through } from '../../../../tooling/labs/graph-check.mjs';

/** The gradient between the two points that are drawn; both lie on the line. */
const seen = (q) => {
  const [a, b] = q.pic[1].dots;
  const { m, c } = q.pic[1].lines[0];
  assert.deepEqual(through(a, b), { m, c });
  return [gradient(a, b)];
};

const hand = {
  'work 1': (q) => {
    const [a, b] = points(q.q);
    return [b[0] - a[0], b[1] - a[1], gradient(a, b)];
  },
  'work 2': (q) => {
    const [xs, ys] = q.pic[1].map((r) => r.slice(1).map((t) => Number(t.replace('−', '-'))));
    const all = xs.slice(1).map((x, i) => gradient([xs[i], ys[i]], [x, ys[i + 1]]));
    assert.equal(new Set(all).size, 1);
    return [all[0]];
  },
  'practice 1': seen,
  'practice 2': seen,
  'practice 3': (q) => [gradient(...points(q.q))],
  'practice 4': (q) => [gradient(...points(q.q))],
  'practice 6': seen,
  'practice 7': (q) => {
    const [a, b, c] = points(q.q);
    return [gradient(a, b), c[1] + 3 * gradient(a, b)];
  },
  'practice 8': [3 + 4 * (5 - 1)],
  // The choices in words, read and decided one by one.
  'work 3': '0',
  'practice 5': '−5',
  'practice 9': 'C',
  'practice 10': '8 ÷ 4 = 2',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.climb) {
    const right = t.tiles.filter((x) => !x[1]);
    assert.equal(right.length, 1);
    const said = right[0][0].split('= ')[1].replace('−', '-').replace('½', '0.5');
    assert.equal(gradient(t.a, t.b), Number(said), t.q);
  }
  assert.equal(at(through([1, 2], [5, 10]), 3), 6);
});
