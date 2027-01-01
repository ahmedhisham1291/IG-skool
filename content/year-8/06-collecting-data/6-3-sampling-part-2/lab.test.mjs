// The lab "Recap: Bias": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, sum } from '../../../../tooling/labs/plain-check.mjs';

const share = (groups, size) => groups.map((g) => (g * size) / sum(groups));

const hand = {
  'practice 1': [(44 * 100) / 275],
  'practice 2': 'It is biased, although it is large',
  'practice 3': share([180, 320], 25),
  'practice 4': 'How many hours do you sleep on a school night?',
  'practice 5': (o) => o.startsWith('Only') || o.includes('company'),
  'practice 6': (q) => {
    const { v, min } = q.pic[1];
    return [(v[1] - min) / (v[0] - min)];
  },
  'practice 7': [(18 / 24) * 100, (20 / 32) * 100],
  'practice 8': '5 children are far too few',
  'practice 9': share([180, 240, 300], 40).map(Math.round),
  'practice 10': 'Choose 200 homes by chance from the list of all homes',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.crowd) {
    const rate = (list) => list.filter((i) => t.crowd[i] === 'x').length / list.length;
    const all = rate([...t.crowd].map((_, i) => i));
    t.ways.forEach(([name, list], k) => {
      assert.equal(new Set(list).size, 10, name);
      assert.equal(Math.abs(rate(list) - all) <= 0.1, k === t.best, name);
      assert.equal(t.no[k] === '', k === t.best, name);
    });
    // Every 4th name.
    const names = t.ways[t.best][1];
    names.slice(1).forEach((n, i) => assert.equal(n - names[i], 4));
  }
  for (const t of data.cause) for (const [, group] of t.items) assert.ok(t.groups[group], t.q);
  for (const t of data.mend) for (const [, push, why] of t.parts) assert.equal(push, why !== '');
  for (const t of data.quota) {
    const fair = share(
      t.groups.map((g) => g[1]),
      sum(t.first),
    );
    for (const n of fair) assert.ok(Number.isInteger(n), t.q);
    assert.notDeepEqual(t.first, fair, t.q);
  }
  assert.equal(sum(share([180, 240, 300], 40).map(Math.round)), 40);
  assert.equal(4 / 5, 0.8);
});
