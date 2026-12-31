// The lab "Tree diagrams": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const tidy = (n) => Math.round(n * 1e9) / 1e9;

const hand = {
  'work 1': (q) => [tidy(1 - q.pic[1].p[0]), tidy(1 - q.pic[1].q[0])],
  'work 2': (q) => [tidy(q.pic[1].p[0] * q.pic[1].q[0]), tidy(q.pic[1].p[1] * q.pic[1].q[1])],
  'work 3': [tidy(0.4 * 0.3), tidy(1 - 0.4 * 0.3)],
  'practice 1': [tidy(1 - 0.3), tidy(0.3 * 0.6), tidy(0.7 * 0.4)],
  'practice 3': [tidy(0.8 * 0.5), tidy(0.2 * 0.5)],
  'practice 4': [tidy(0.2 * 0.2), tidy(0.3 * 0.5), tidy(0.5 * 0.5)],
  'practice 5': (q) => [tidy(q.pic[1].p[0] * q.pic[1].q[0]), tidy(q.pic[1].p[1] * q.pic[1].q[1])],
  'practice 6': [tidy(1 - 0.15 * 0.4), tidy(0.15 * 0.6 + 0.85 * 0.4)],
  'practice 7': [tidy(0.3 * 0.55), tidy(0.3 * 0.45)],
  'practice 10': [tidy(0.9 * 0.2 + 0.1 * 0.8)],
  // The choices in words, read and decided one by one.
  'practice 2': '[[25/36]]',
  'practice 8': '[[1/6]]',
  'practice 9': '[[3/4]]',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const trees = [...data.tree.map((t) => [t.p, t.q2])];
  for (const q of [...data.work, ...data.practice])
    if (q.pic?.[0] === 'branches') trees.push([q.pic[1].p, q.pic[1].q]);
  assert.equal(trees.length, 6);
  for (const [p, q] of trees) assert.deepEqual([tidy(p[0] + p[1]), tidy(q[0] + q[1])], [1, 1]);
  // The paths that are asked for, and the result in the text at the end.
  const FITS = [(n) => n === 2, (n) => n === 1, (n) => n >= 1];
  data.tree.forEach((t, k) => {
    const hits = [0, 1, 2, 3].filter((id) => FITS[k](Number(id < 2) + Number(id % 2 === 0)));
    assert.deepEqual(t.want, hits, t.q);
    const sum = hits.reduce((a, id) => a + t.p[id < 2 ? 0 : 1] * t.q2[id % 2], 0);
    assert.ok(t.ok.includes(`= ${tidy(sum)}.`), t.ok);
  });
  const only = (q, value) =>
    q.options.forEach((o, i) =>
      assert.equal(Math.abs(calc(o) - value) < 1e-9, i === q.a, `${q.q}: ${o}`),
    );
  only(data.practice[1], (5 / 6) ** 2);
  const [first, second] = data.practice[7].pic[1];
  assert.deepEqual(data.practice[8].pic[1], [first, second]);
  const spins = first.flatMap((a) => second.map((b) => (a % 2) + (b % 2)));
  only(data.practice[7], spins.filter((n) => n === 2).length / spins.length);
  only(data.practice[8], spins.filter((n) => n >= 1).length / spins.length);
});
