// The lab "Dividing by a decimal": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc, proved } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 3': proved,
  'practice 1': proved,
  'practice 2': proved,
  'practice 3': [400 / 8],
  'practice 4': [33.6 / 7],
  'practice 5': (q) => {
    q.pic[1][1].slice(1).forEach((v, i) => assert.equal(v, 17 * (i + 1)));
    return [Number((792.2 / 17).toFixed(6))];
  },
  'practice 6': [600 / 6, 588 / 6],
  'practice 7': [Number((25 / 7).toFixed(1))],
  'practice 8': (q) => {
    const [[x0], [x1], [, y]] = q.pic[1].pts;
    assert.ok(Math.abs(((x1 - x0) * y) / 2 - 7.92) < 1e-9, 'the drawing has this area');
    return [y];
  },
  // The choices in words, read and decided one by one.
  'practice 9': '18 ÷ 0.2',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.pieces) {
    const n = t.a / t.b;
    assert.ok(Math.abs(n - Math.round(n)) < 1e-9 && n <= 12, t.q);
    assert.ok(t.ok.includes(`= ${Math.round(n)}`), t.ok);
  }
  data.practice[8].options.forEach((o, i) =>
    assert.equal(Math.abs(calc(o) - 60) > 1, i === data.practice[8].a, o),
  );
});
