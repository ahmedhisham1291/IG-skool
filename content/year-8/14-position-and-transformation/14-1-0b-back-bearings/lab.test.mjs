// The lab "Bearings using alternate angles": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const rad = (g) => (g * Math.PI) / 180;
const inside = ([x, y], box) => x >= box[0] && y >= box[1] && x <= box[2] && y <= box[3];
/** The bearing of one place from another, measured in the map of the question. */
const seen = (q, from, to) => {
  const { places } = q.pic[1];
  const [dx, dy] = [0, 1].map((k) => places[to][k] - places[from][k]);
  return (Math.round((Math.atan2(dx, dy) * 180) / Math.PI) + 360) % 360;
};
const back = (b) => (b + 180) % 360;

const hand = {
  'work 1': (q) => [seen(q, 'B', 'A')],
  'work 2': (q) => [seen(q, 'D', 'C')],
  'practice 1': [back(36)],
  'practice 2': [back(287)],
  'practice 3': '180°',
  'practice 4': '007°',
  'practice 5': [back(14)],
  'practice 6': (q) => [360 - seen(q, 'B', 'A')],
  'practice 7': 'You turn round completely: a half turn',
  'practice 8': '096°',
  'practice 9': [103 + 40, back(103 + 40)],
  'practice 10': 'It is smaller when the first one is 180° or more',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.aim) {
    const want = t.back ? (t.bearing + 180) % 360 : t.bearing;
    assert.ok(want % 5 === 0 && t.ok.includes(String(want)), t.q);
    const end = [
      t.from[0] + Math.sin(rad(t.bearing)) * t.cm,
      t.from[1] + Math.cos(rad(t.bearing)) * t.cm,
    ];
    for (const p of [t.from, end]) assert.ok(inside(p, t.box), t.q);
  }
  assert.deepEqual([72, 329, 0, 187, 276].map(back), [252, 149, 180, 7, 96]);
  for (const [name, group] of data.sign[0].items)
    assert.equal(group, Number.parseInt(name, 10) < 180 ? 0 : 1, name);
});
