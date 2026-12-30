// The lab "Sharing in a ratio": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, sum } from '../../../../tooling/labs/plain-check.mjs';

const share = (total, ...r) => r.map((v) => (total * v) / sum(r));

const hand = {
  'work 1': [5 + 1 + 2, 96 / (5 + 1 + 2)],
  'work 2': share(96, 5, 1, 2),
  'practice 1': (q) => share(132, ...q.pic[1].map((r) => r[1])),
  'practice 2': [share(180, 4, 3, 8)[2]],
  'practice 3': [share(360, 1, 3, 6, 2)[2] - share(360, 1, 3, 6, 2)[0]],
  'practice 5': [share(63, 4, 1, 2)[0], share(63 - 15, 3, 1, 2)[0]],
  'practice 6': [sum(share(20, 2, 3, 5).map((n, i) => n * [50, 25, 10][i])) / 100],
  'practice 7': [Math.round(share(2000, 0.6, 1.3, 0.1)[1])],
  'practice 8': [(14 / 2) * (2 + 3 + 5)],
  'practice 9': [(18 / (5 - 3)) * 3],
  // The choices in words, read and decided one by one.
  'practice 4': 'They must divide by all 5 parts',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.deal) {
    const all = share(t.total, ...t.r);
    assert.ok(all.every(Number.isInteger));
    assert.equal((t.total / sum(t.r)) % (t.many ?? 1), 0);
    for (const v of all) assert.ok(t.ok.includes(String(v)), `${t.q} ${v}`);
  }
  assert.deepEqual(share(60, 3, 2), [36, 24]);
  // Taking 15 shapes out is possible: no kind of shape gets more.
  const now = share(48, 3, 1, 2);
  share(63, 4, 1, 2).forEach((n, i) => assert.ok(n >= now[i]));
});
