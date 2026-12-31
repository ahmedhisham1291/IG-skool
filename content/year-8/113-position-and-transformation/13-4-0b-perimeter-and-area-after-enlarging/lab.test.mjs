// The lab "Perimeter and area after enlarging": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';
import { area, tidy } from '../../../../tooling/labs/plane-check.mjs';

const hand = {
  'work 1': () => {
    const side = 5 * 3;
    return [4 * side, side * side];
  },
  'work 2': [16 * 2, 15 * 2 * 2],
  'work 3': [Math.sqrt(25)],
  'practice 1': [12 * 4, 6 * 4 * 4],
  'practice 2': [45 / 3, 63 / 3 / 3],
  'practice 4': [2 * 3, 2 * (3 * 2), 3 * 3, (3 * 2) ** 2],
  'practice 5': [2 * 3 * 3],
  'practice 6': [Math.sqrt(72 / 8), 12 * Math.sqrt(72 / 8)],
  'practice 8': () => {
    const at = (k) =>
      area([
        [0, 0],
        [4 * k, 0],
        [k, 3 * k],
      ]);
    return [at(1), tidy(at(2.5))];
  },
  'practice 9': [10 * 1.5, 14 * 1.5, 10 * 1.5 * (14 * 1.5)],
  'practice 10': (t) => ['The angles', 'The shape'].includes(t),
  // The choices in words, read and decided one by one.
  'practice 3': '1 : 16',
  'practice 7': 'A 1 by 1 square and a 2 by 2 square',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const GOAL = [() => 3, () => Math.sqrt(16), (t) => 20 / (2 * (t.w + t.h))];
  data.size.forEach((t, i) => {
    assert.equal(t.want, GOAL[i](t), t.q);
    assert.ok(t.want > 1 && t.want <= t.most);
  });
  assert.equal(data.size[2].w * data.size[2].h * 4, 24);
});
