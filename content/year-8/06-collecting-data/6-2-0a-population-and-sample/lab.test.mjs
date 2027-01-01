// The lab "Population and sample": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const percent = (part, all) => Math.round((part * 1e6) / all) / 1e4;

const hand = {
  'work 1': [percent(60, 1500)],
  'work 2': [percent(12, 40), (12 / 40) * 600],
  'practice 1': 'All pupils of the town',
  'practice 2': 'A tested match is burned',
  'practice 3': (o) => !/exactly/.test(o),
  'practice 4': '10 boys and 10 girls',
  'practice 5': 'The 10 trees at the gate',
  'practice 6': 'The one of 200',
  'practice 7': [0.05 * 2400],
  'practice 8': [(2 / 50) * 4000],
  'practice 9': 'The whole population',
  'practice 10': 'There are too many children in the sample',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.crowd) {
    const has = (list) => percent(list.filter((i) => t.crowd[i] === 'x').length, list.length);
    const all = has([...t.crowd].map((_, i) => i));
    assert.equal(t.crowd.length % t.across, 0);
    assert.equal(all, 40);
    t.ways.forEach(([name, list], i) => {
      assert.equal(new Set(list).size, list.length, name);
      if (i === t.best) assert.equal(has(list), all, name);
      else assert.ok(Math.abs(has(list) - all) >= 20 && t.no[i], name);
    });
    assert.equal(t.no[t.best], '');
  }
  for (const t of data.who) for (const [, group] of t.items) assert.ok(t.groups[group], t.q);
});
