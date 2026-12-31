// The lab "Surface area of a pyramid": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, sum } from '../../../../tooling/labs/plain-check.mjs';

/** All the faces of a pyramid: b the side of the base, h the height of a face. */
const whole = ({ b, h, three }) => (three ? 4 * ((b * h) / 2) : b * b + 4 * ((b * h) / 2));

const hand = {
  'work 1': (q) => [q.pic[1].b ** 2, whole(q.pic[1]) - q.pic[1].b ** 2],
  'practice 1': (q) => [whole(q.pic[1])],
  'practice 2': (q) => [whole(q.pic[1])],
  'practice 3': [(2 * ((132 - 36) / 4)) / 6],
  'practice 4': [(2 * ((6 * 36) / 4)) / 12],
  'practice 5': (q) => [whole(q.pic[1]) - q.pic[1].b ** 2],
  'practice 6': (q) => [whole(q.pic[1])],
  'practice 8': [2 * (9 * 6 + 9 * 4 + 6 * 4)],
  'practice 9': [whole({ b: 1, h: 2 }), whole({ b: 3, h: 6 })],
  'practice 10': [(6 * 5.2 + 3 * 6 * 9) / 2],
  // The choices in words, read and decided one by one.
  'work 2': '5 cm, along the face',
  'practice 7': '1 square and 4 triangles, one on each side',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  const two = data.work[1].pic[1];
  assert.equal(Math.hypot(two.v, two.b / 2), two.h, 'the two heights belong together');
  assert.equal(whole(two), 144);
  assert.equal(whole(data.practice[3].pic[1]), 216);
  const solids = [...data.work, ...data.practice].flatMap((q) => (q.pic ? [q.pic[1]] : []));
  for (const p of [...solids, ...data.parts.map((t) => t.net)]) {
    // A square pyramid stands when its face is higher than half the base; four equal faces need
    // a triangle whose sides are long enough to close: all its angles below 90 degrees.
    assert.ok(p.h > p.b / 2, `base ${p.b}, face ${p.h}`);
  }
  for (const t of data.parts) {
    assert.equal(sum(t.parts.map((p) => p[3])), whole(t.net));
    assert.ok(t.ok.includes(`${whole(t.net)} cm²`));
  }
});
