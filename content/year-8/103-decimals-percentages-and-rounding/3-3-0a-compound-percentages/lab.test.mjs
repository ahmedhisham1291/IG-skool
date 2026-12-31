// The lab "Compound percentages": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, slotsOf } from '../../../../tooling/labs/plain-check.mjs';

const near = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
/** The changes in a text as multipliers: "Up 20%, then down 5%" gives [1.2, 0.95]. */
const changes = (text) =>
  [...text.matchAll(/(up|down)(?: by)? (\d+)%/gi)].map(([, way, p]) =>
    way.toLowerCase() === 'up' ? 1 + p / 100 : 1 - p / 100,
  );
const both = (text) => changes(text).reduce((a, b) => a * b, 1);
/** These are the answers. */
const are =
  (...list) =>
  (q) => {
    slotsOf(q).forEach((v, i) => assert.ok(near(v, list[i]), `${q.q} ${v} ${list[i]}`));
    assert.equal(slotsOf(q).length, list.length);
    return slotsOf(q);
  };

const hand = {
  'work 1': are(300 * 1.2, 1 - 0.05, 300 * 1.2 * 0.95),
  'work 2': (q) => are(both(q.q), both(q.q), 50 * both(q.q))(q),
  'work 3': are(5000 * 1.04, 5000 * 1.04 ** 2),
  'practice 1': '1.05',
  'practice 2': (q) => are(both(q.q))(q),
  'practice 3': (q) => are(600 * both(q.q))(q),
  'practice 4': 'They are equal',
  'practice 5': 'Lower than at the start',
  'practice 6': (q) => are(both(q.q))(q),
  'practice 7': 'Up 20%, then down 10%',
  'practice 8': are(10000 * 0.9 ** 2, 10000 * 0.9 ** 3),
  'practice 9': '1800 after 7 years, down 12% each year',
  'practice 10': are(150 / 1.25),
  'practice 11': are(0.88 / 1.6, 100 * (1 - 0.88 / 1.6)),
  'practice 12': (o) => near(both(o), 1.2),
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.change) {
    assert.ok(t.q.includes(`${t.from} dollars`), t.q);
    changes(t.q).forEach((v, i) => assert.ok(near(v, 1 + t.by[i] / 100), t.q));
    assert.equal(changes(t.q).length, t.by.length);
  }
  assert.ok(near(200 * both(data.change[0].q), 264));
  assert.ok(500 * both(data.change[2].q) < 500);
  const years = data.years.map((t) => {
    let n = 0;
    const worth = () => t.from * (1 + t.by / 100) ** n;
    while (t.by < 0 ? worth() >= t.goal : worth() <= t.goal) n += 1;
    assert.ok(n <= t.max && t.ok.startsWith(`After ${n} years.`), t.q);
    return n;
  });
  assert.deepEqual(years, [4, 5]);
  assert.ok(near(0.85 * 1.15, 1.15 * 0.85) && 1.1 * 0.9 < 1);
  data.practice[6].options.forEach((o, i) =>
    assert.equal(near(both(o), 1.08), i === data.practice[6].a, o),
  );
  assert.ok(near(1 - 0.12, 0.88));
});
