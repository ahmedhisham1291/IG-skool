// The lab "Comparing sampling methods": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const percent = (part, all) => Math.round((part * 1e6) / all) / 1e4;

const hand = {
  'work 1': [(80 * 6) / 60, 2 + 15 / 60],
  'work 2': [percent(150, 200), percent(27, 60)],
  'practice 1': 'At the theatre',
  'practice 2': 'People who never ride a bike',
  'practice 3': 'To make the list takes time',
  'practice 4': 'No, the same people are missing',
  'practice 5': 'One test every 2 km',
  'practice 6': 'Few people will do it, and they are not like the others',
  'practice 7': (o) => /every grade|by chance/.test(o),
  'practice 8': [600 / 1.5 - 600 / 4],
  'practice 9': [0.2 * 300, 75 - 0.2 * 300],
  'practice 10': 'I take a list, because then everybody has a chance',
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
  for (const t of data.good) for (const [, group] of t.items) assert.ok(t.groups[group], t.q);
});
