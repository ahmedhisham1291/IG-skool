// The lab "A sample in proportion": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const total = (list) => list.reduce((a, b) => a + b, 0);
/** A sample of this size, shared like the groups. */
const share = (groups, size) => groups.map((g) => (g * size) / total(groups));

const hand = {
  'work 1': [320 + 480, ...share([320, 480], 50)],
  'work 2': share([75, 110, 65], 40).map(Math.round),
  'work 3': [36 / 4, 36 - 36 / 4],
  'work 4': (q) => {
    const rows = q.pic[1].slice(1).map((r) => r.slice(1).map(Number));
    const all = total(rows.flat());
    return [(rows[1][1] * 40) / all, ((rows[0][0] + rows[1][0]) * 40) / all];
  },
  'practice 1': [(240 / 400) * 50],
  'practice 2': [36 / 0.45 - 36],
  'practice 3': share([3, 2, 1], 42),
  'practice 4': (o) => {
    const [cats, dogs] = o.match(/\d+/g).map(Number);
    return cats * 180 === dogs * 120;
  },
  'practice 5': '7, 7 and 6',
  'practice 6': 'Take one of them',
  'practice 7': [(12 / 48) * 100, Math.round(0.3 * 48)],
  'practice 8': [(9 * 2400) / 60],
  'practice 9': 'There are twice as many cars, so it should be 20 and 10',
  'practice 10': [(80 / 2) * 0.3, (80 / 2) * 0.7],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.quota) {
    const groups = t.groups.map((g) => g[1]);
    const fair = share(groups, total(t.first));
    for (const n of fair) assert.ok(Number.isInteger(n), t.q);
    assert.notDeepEqual(t.first, fair);
    for (const g of groups) assert.ok(t.q.includes(String(g)), t.q);
    assert.ok(t.q.includes(`sample of ${total(t.first)}`), t.q);
  }
  assert.deepEqual(share([75, 110, 65], 40), [12, 17.6, 10.4]);
  assert.equal(total([12, 18, 10]), 40);
  assert.deepEqual(share([200, 100], 30), [20, 10]);
  assert.equal((4 * 40) / (396 + 4), 0.4);
});
