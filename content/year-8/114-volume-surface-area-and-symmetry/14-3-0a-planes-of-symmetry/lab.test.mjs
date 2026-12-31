// The lab "Planes of symmetry": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';
import {
  corners,
  mirrors,
  planes,
  prism,
  pyramid,
  regular,
} from '../../../../tooling/labs/solid-check.mjs';

const hand = {
  'work 1': [6, 8].flatMap((n) => [
    planes(pyramid(n)),
    planes(corners({ face: regular(n), len: 3 })),
  ]),
  'work 2': [4, 5, 6].map((n) => planes(pyramid(n))),
  'work 3': () => {
    const all = planes(corners({ face: regular(4), len: Math.SQRT2 }));
    return [3, all - 3, all];
  },
  'practice 2': (q) => [planes(corners(q.pic[1]))],
  'practice 4': (q) => [planes(corners(q.pic[1]))],
  'practice 5': [planes(pyramid(4))],
  'practice 6': [planes(pyramid(10)), planes(corners({ face: regular(12), len: 3 }))],
  'practice 7': [
    planes(
      corners({
        face: [
          [0, 0],
          [5, 0],
          [1, 4],
        ],
        len: 4,
      }),
    ),
  ],
  'practice 8': [[9, 10, 11, 12].find((n) => planes(corners({ face: regular(n), len: 3 })) === 12)],
  'practice 9': (q) => [2 * prism(q.pic[1])],
  'practice 10': [
    planes(
      corners({
        face: [
          [0, 0],
          [4, 0],
          [4, 4],
          [0, 4],
        ],
        len: 1,
      }),
    ),
    planes(
      corners({
        face: [
          [0, 0],
          [4, 0],
          [4, 3],
          [0, 3],
        ],
        len: 1,
      }),
    ),
    planes(corners({ face: regular(3), len: 4 })),
  ],
  // The choices in words, read and decided one by one.
  'practice 1': 'No, the parts are not mirror images in it',
  'practice 3': 'More than you can count',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.plane) {
    for (const [cut, yes] of t.planes) assert.equal(mirrors(t.solid, cut), yes, `${t.q} ${cut}`);
    // Every plane of symmetry of the solid is asked for.
    assert.equal(t.planes.filter((p) => p[1]).length, planes(corners(t.solid)), t.q);
  }
  const first = data.practice[0].pic[1];
  assert.equal(mirrors(first, first.cuts[0]), false);
});
