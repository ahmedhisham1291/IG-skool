// The lab "Points on a line segment": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';
import { along, points, tidy } from '../../../../tooling/labs/plane-check.mjs';

const hand = {
  'work 1': (q) => [1 / 4, 3 / 4].flatMap((f) => along(...points(q.q), f)),
  'work 2': (q) => {
    const [c, d] = points(q.q);
    return [(d[0] - c[0]) / 3, (d[1] - c[1]) / 3, ...along(c, d, 1 / 3)];
  },
  'work 3': (q) => [2, 10].flatMap((n) => points(q.q)[0].map((v) => v * n)),
  'practice 2': (q) => along(...points(q.q), 5 / 8),
  'practice 3': (q) => [3, 20].flatMap((n) => points(q.q)[1].map((v) => v * n)),
  'practice 4': (q) => along(...points(q.q), 4 / 6),
  'practice 5': (q) => along(...points(q.q), 3 / 5),
  'practice 6': (q) => points(q.q)[1].map((v) => (v / 2) * 5),
  'practice 8': (q) => along(...points(q.q), 3 / 5),
  'practice 10': (q) => {
    const all = [1, 2, 3, 4, 5].map((n) => along(...points(q.q), n / 6));
    const equal = all.filter(([x, y]) => x === y);
    assert.equal(equal.length, 1);
    return [...equal[0], ...all[2]];
  },
  // The choices in words, read and decided one by one.
  'practice 1': '(6, 14)',
  'practice 7': '2 : 3',
  'practice 9': '[[1/3]]',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.along) {
    const [, n, of] = /\[\[(\d)\/(\d)\]\] of the way/.exec(t.q);
    assert.deepEqual([t.want, t.pieces], [Number(n), Number(of)]);
    const [x, y] = along(t.a, t.b, t.want / t.pieces);
    assert.ok(t.ok.includes(`(${x}, ${y})`), t.ok);
    assert.ok([0, 1].every((i) => Number.isInteger((t.b[i] - t.a[i]) / t.pieces)));
  }
  const first = data.practice[0];
  first.options.forEach((o, i) =>
    assert.equal(points(o)[0].join() === along(...points(first.q), 2 / 5).join(), i === first.a, o),
  );
  const [e, c, d] = points(data.practice[8].q);
  assert.deepEqual(along(c, d, 1 / 3), e);
  assert.equal(tidy(1 / 3), tidy((e[0] - c[0]) / (d[0] - c[0])));
});
