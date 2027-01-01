// The lab "Three-figure bearings": every answer is worked out again here (docs/adr/0156).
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

const hand = {
  'work 1': (q) => [seen(q, 'P', 'Q')],
  'work 2': (q) => [180, seen(q, 'P', 'Q')],
  'practice 1': '009°',
  'practice 2': '270°',
  'practice 3': 'At L',
  'practice 4': (q) => [seen(q, 'P', 'Q')],
  'practice 5': (q) => [seen(q, 'H', 'K')],
  'practice 6': (q) => [seen(q, 'F', 'G')],
  'practice 7': 'Nearly south, a little to the west',
  'practice 8': [(35 - 100 + 360) % 360],
  'practice 9': (o) => {
    const n = Number(o.replace('−', '-').replace('°', ''));
    return n < 0 || n >= 360;
  },
  'practice 10': '292°',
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
  assert.deepEqual(
    [360 - 52, 180 + 25, 90 + 34, 47 + 66, 360 - 130, 360 - 68],
    [
      seen(data.work[0], 'P', 'Q'),
      seen(data.work[1], 'P', 'Q'),
      seen(data.practice[3], 'P', 'Q'),
      seen(data.practice[4], 'H', 'K'),
      seen(data.practice[5], 'F', 'G'),
      seen(data.practice[9], 'A', 'B'),
    ],
  );
  for (const t of data.name) for (const [, group] of t.items) assert.ok(t.groups[group], t.q);
});
