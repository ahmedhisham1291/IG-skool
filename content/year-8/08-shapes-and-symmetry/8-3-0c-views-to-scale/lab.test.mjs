// The lab "Views to scale": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const box = (q) => q.pic[1];

const hand = {
  'work 1': [50 / 100, (6 * 100) / 50],
  'work 2': [7.5 * 4],
  'practice 1': [35 / 5],
  'practice 2': [4.5 * 2],
  'practice 3': [80 / 20],
  'practice 4': [(7 * 200) / 100],
  'practice 5': (q) => [box(q).l / 2, box(q).w / 2],
  'practice 6': (q) => [box(q).l / 3, box(q).h / 3],
  'practice 7': [18 / 6],
  'practice 8': 'The house looks too tall',
  'practice 9': [4 * 5, 3 * 5, 2 * 5],
  'practice 10': [((14 / 2) * 100) / 400],
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.scale) {
    const { l, w, h } = t.box;
    const real = { plan: [l, w], front: [l, h], side: [w, h] }[t.view];
    real.forEach((x, i) => {
      const cm = x / t.scale;
      assert.ok(Number.isInteger(cm * 2) && cm <= 5, `${t.q} ${x}`);
      assert.ok(Number.isInteger((cm - t.start[i]) * 2), t.q);
    });
  }
});
