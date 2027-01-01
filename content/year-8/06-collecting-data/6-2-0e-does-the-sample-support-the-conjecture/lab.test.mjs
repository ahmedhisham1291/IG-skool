// The lab "Does the sample support the conjecture?": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, sum } from '../../../../tooling/labs/plain-check.mjs';

const percent = (part, all) => Math.round((part * 1e6) / all) / 1e4;
const row = (q, i) => q.pic[1][i].slice(1).map(Number);

const hand = {
  'work 1': [80 / 2, percent(52, 80)],
  'work 2': (q) => {
    const [children, families] = [row(q, 0), row(q, 1)];
    return [
      children[families.indexOf(Math.max(...families))],
      families[children.indexOf(2)],
      sum(families),
    ];
  },
  'practice 1': 'The sample does not support it',
  'practice 2': 'Cats sleep longer than dogs',
  'practice 3': (o) => !/lying/.test(o),
  'practice 4': 'Yes, 4 has the highest frequency',
  'practice 5': [Math.round(percent(12 + 20, 30 + 40) * 10) / 10],
  'practice 6': 'Ask many more people',
  'practice 7': [90 / 3, percent(27, 90)],
  'practice 8': 'About 8 hours, samples differ a little',
  'practice 9': 'A sample from the city',
  'practice 10': '24 of 40 agreed, so my sample supports the conjecture',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const [zoo, way] = data.again;
  for (const t of data.again) {
    for (const s of t.samples) {
      assert.equal(sum(s), 20);
      assert.ok(Math.max(...s) <= t.max);
    }
  }
  const all = (t, i) => sum(t.samples.map((s) => s[i]));
  assert.ok(zoo.samples.every((s) => s[0] === Math.max(...s)));
  assert.ok(all(zoo, 0) > 30 && zoo.ok.includes(`${all(zoo, 0)} of 60`));
  assert.ok(all(way, 0) < all(way, 1) && way.samples[0][0] > way.samples[0][1]);
  assert.ok(way.ok.includes(`${all(way, 0)} by train, ${all(way, 1)} by car`));
});
