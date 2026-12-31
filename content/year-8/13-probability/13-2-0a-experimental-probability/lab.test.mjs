// The lab "Experimental probability": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, sum } from '../../../../tooling/labs/plain-check.mjs';

/** The throws of the kit, made again from the seed (kit/chances.js). */
const throws = (seed, p, count) => {
  let x = seed;
  let hits = 0;
  for (let i = 0; i < count; i += 1) {
    x = (x * 48271) % 2147483647;
    if (x / 2147483647 < p) hits += 1;
  }
  return hits;
};

const hand = {
  'work 1': [36 / 80],
  'work 2': (q) => {
    const times = q.pic[1][1].slice(1);
    assert.equal(sum(times), 400);
    return [(times[0] + times[2] + times[4]) / 400];
  },
  'work 3': [3 / 5],
  'practice 1': (q) => {
    const times = q.pic[1][1].slice(1);
    assert.equal(sum(times), 120);
    return [times[1] / 120];
  },
  'practice 2': [(120 * 2) / 6],
  'practice 3': [(183 + 201) / (500 + 500)],
  'practice 6': [Math.round((118 / 400) * 10)],
  'practice 7': [0.15 * 200],
  'practice 9': [4 / 10, (4 + 26) / (10 + 40)],
  // The choices in words, read and decided one by one.
  'practice 4': 'You cannot say yet',
  'practice 5': 'It is probably biased',
  'practice 8': 'Nour',
  'practice 10': 'One of each should come about 30 times',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.equal(sum(data.practice[4].pic[1][1].slice(1)), 200);
  // What the texts say about the throws of the computer is what the page shows.
  for (const t of data.trial) {
    for (const [n, hits] of t.after) {
      assert.equal(throws(t.seed, t.real, n), hits);
      assert.ok(t.ok.includes(String(hits / n)), `${hits} of ${n}`);
    }
  }
  const [fair, biased] = data.trial.map((t) => t.after[1][1] / 1000 - t.fair);
  assert.ok(Math.abs(fair) < 0.01 && Math.abs(biased) > 0.1);
});
