// The lab "Chance experiments": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const sum = (list) => list.reduce((a, b) => a + b, 0);
/** The same throws as Chances.throws in the kit. */
const throws = (seed, p, count) => {
  let x = seed;
  let hits = 0;
  for (let i = 0; i < count; i += 1) {
    x = (x * 48271) % 2147483647;
    if (x / 2147483647 < p) hits += 1;
  }
  return hits;
};
/** Exactly one tile of a step is right, and it is this one. */
const rightKind = (t, name) =>
  assert.deepEqual(
    t.kinds.filter(([, why]) => why === '').map(([words]) => words),
    [name],
    t.q,
  );

const hand = {
  'work 1': [18 / 40],
  'work 2': [6 + 9, 10 + 20, 15 / 30],
  'work 3': [300 * 0.2],
  'practice 1': (q) => {
    const f = q.pic[1][1].slice(1);
    assert.equal(sum(f), 40);
    return [f[2] / 40, (f[2] + f[3]) / 40, f[0] / 40];
  },
  'practice 2': (q) => {
    const spins = q.eq.match(/[RB]/g);
    const reds = spins.filter((c) => c === 'R').length;
    assert.equal(spins.length, 20);
    return [reds / 20, (reds + 5) / 40];
  },
  'practice 3': (q) => {
    const f = q.pic[1][1].slice(1);
    assert.equal(sum(f), 50);
    return [f[0] / 50, sum(f.slice(2)) / 50];
  },
  'practice 4': (q) => {
    const [n, green] = q.pic[1].map((r) => r.slice(1));
    return [green[0] / n[0], green[2] / n[2], Math.round((10 * green[2]) / n[2])];
  },
  'practice 5': (q) => {
    const [n, white] = q.pic[1].map((r) => r.slice(1));
    return [1, 3, 4].map((i) => white[i] / n[i]);
  },
  'practice 8': [27 / 150, 150 / 6],
  'practice 10': [0.35 * 40, (0.35 * 40 + 22) / 100],
  // The choices in words, read and decided one by one.
  'practice 6': (q) => {
    const digits = q.eq.match(/\d/g).map(Number);
    assert.equal(digits.length, 10);
    return [digits.filter((d) => d < 3).length / 10];
  },
  'practice 7': '0.25',
  'practice 9': 'Probably not, 0.3 is far from 0.17 after so many rolls',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  // The throws come from a seed, so the graph says the same every time: it wobbles, then it settles.
  for (const t of data.settle)
    for (const [who, seed] of t.people) {
      const at = (n) => throws(seed, t.p, n) / n;
      assert.ok(Math.abs(at(10) - t.p) > 0.1, `${who} wobbles at first`);
      for (const n of [400, 700, 1000]) assert.ok(Math.abs(at(n) - t.p) < 0.03, `${who} at ${n}`);
      assert.ok(Math.abs(at(1000) - t.p) < 0.01, `${who} at 1000`);
    }
  rightKind(data.settle[0], '0.5');
  assert.equal(throws(data.settle[0].people[0][1], 0.5, 10), 7);
  rightKind(data.settle[1], String(10 * data.settle[1].p));
  rightKind(data.settle[2], 'They get nearer');
  // Two coins: 20 flips more each time, whole numbers of "two heads", and an end near 0.25.
  for (const [, points] of data.practice[6].pic[1].lines) {
    for (const [n, v] of points)
      assert.ok(Number.isInteger(Number((n * v).toFixed(6))), `${n}: ${v}`);
    assert.ok(Math.abs(points.at(-1)[1] - 0.25) < 0.02);
  }
  assert.equal(180 / 600, 0.3);
});
