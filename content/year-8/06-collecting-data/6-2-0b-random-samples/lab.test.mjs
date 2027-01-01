// The lab "Choosing a sample": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const percent = (part, all) => Math.round((part * 1e6) / all) / 1e4;
/** The numbers that stay: on the list, and each one once. */
const kept = (draws, all) => [...new Set(draws.filter((n) => n <= all))];

const hand = {
  'work 1': [300 / 15, percent(15, 300)],
  'work 2': [(10 * 90) / (90 + 60), (10 * 60) / (90 + 60)],
  'practice 1': 'Write all names on cards, mix them, draw 12',
  'practice 2': [kept([31, 7, 44, 7, 62, 19, 50, 3], 50).length],
  'practice 3': 'Pupils who never go to the library are missing',
  'practice 4': 'Draw 4 names from each of 6 classes',
  'practice 5': 'Yes, but it is very unlikely',
  'practice 6': 'Take people of every age group',
  'practice 7': [240 / 12],
  'practice 8': 'Each side has the same chance',
  'practice 9': (o) => /computer|eyes/.test(o),
  'practice 10': [percent(24, 24 + 36)],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  // The sample is full with the last draw, not before it.
  for (const t of data.draw) {
    assert.equal(kept(t.draws, t.all).length, t.need, t.q);
    assert.equal(kept(t.draws.slice(0, -1), t.all).length, t.need - 1, t.q);
    assert.equal(t.all % t.across, 0);
  }
  for (const t of data.good) for (const [, group] of t.items) assert.ok(t.groups[group], t.q);
});
