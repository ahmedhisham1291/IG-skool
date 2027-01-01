// The lab "Biased samples": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const percent = (part, all) => (part * 100) / all;

const hand = {
  'work 1': [percent(96, 240), percent(22, 25)],
  'work 2': [300 / 15, 15],
  'work 3': [percent(168, 480), 480 - 168],
  'practice 1': 'Homes drawn from a list of all homes',
  'practice 2': 'His answer is too high',
  'practice 3': [650 - 117, percent(78, 650)],
  'practice 4': 'Too low',
  'practice 5': (o) => !/name/i.test(o),
  'practice 6': 'Draw 6 of the 30 names from a box',
  'practice 7': 'It is always a Friday',
  'practice 8': [60 * 4],
  'practice 9': [percent(30, 40), 0.45 * 40],
  'practice 10': 'Choose places all over the park at random',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.crowd) {
    const has = (list) => percent(list.filter((i) => t.crowd[i] === 'x').length, list.length);
    const all = has([...t.crowd].map((_, i) => i));
    assert.equal(t.crowd.length, 40);
    assert.equal(all, 40);
    t.ways.forEach(([name, list], i) => {
      assert.equal(new Set(list).size, list.length, name);
      if (i === t.best) assert.equal(has(list), all, name);
      else assert.ok(Math.abs(has(list) - all) >= 20 && t.no[i], name);
    });
    assert.equal(t.no[t.best], '');
  }
  for (const t of data.cause) for (const [, group] of t.items) assert.ok(t.groups[group], t.q);
});
