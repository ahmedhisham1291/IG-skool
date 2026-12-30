// The lab "Miles and kilometres": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const km = (m) => Math.round((m / 5) * 8 * 1e6) / 1e6;
const miles = (k) => Math.round((k / 8) * 5 * 1e6) / 1e6;
/** Every order of the three places, there and back. */
const road = { HA: 30, HB: 50, HC: 45, AB: 25, AC: 60, BC: 20 };
const way = (p) => [...p].slice(1).reduce((t, c, i) => t + (road[p[i] + c] ?? road[c + p[i]]), 0);
const shortest = Math.min(...['HABCH', 'HACBH', 'HBACH', 'HBCAH', 'HCABH', 'HCBAH'].map(way));

const hand = {
  'flow 1': [24 / 8, miles(24)],
  'flow 2': [35 / 5, km(35)],
  'practice 1': [miles(64)],
  'practice 2': [km(3500)],
  'practice 3': [miles(136)],
  'practice 4': [km(12)],
  'practice 7': [km(27400 - 12400)],
  'practice 8': [(km(27400 - 12400) * 5) / 100],
  'practice 9': () => [shortest, km(shortest)],
  'practice 10': [(2000 / 10) * 3, 20 / 5 + 600 / 600],
  // The choices in words, read and decided one by one.
  'flow 3': '÷ 8, then × 5',
  'sense 1': '6 miles',
  'sense 2': 'No, her father goes further',
  'sense 3': '3 miles an hour',
  'practice 5': '17[[1/2]] miles',
  'practice 6': '104 km = 65 miles',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.ok(km(6) > 6);
  assert.equal(km(20), 32);
  assert.ok(km(3) > 4);
  assert.ok(miles(136) > 80);
  assert.equal(miles(28), 17.5);
  assert.equal(miles(104), 65);
  assert.deepEqual(
    data.tasks.map((t) => t.n),
    [20 / 5, 56 / 8, 25 / 5],
  );
});
