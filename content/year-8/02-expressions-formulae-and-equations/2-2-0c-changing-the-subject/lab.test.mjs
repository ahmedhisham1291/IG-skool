// The lab "Changing the subject": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { holdsAt, onlyTrue } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 2': [46 - 4, (46 - 4) / 6],
  'practice 6': [(89 - 5) / 12],
  'practice 10': [16 / 2 + 6],
  'practice 5': [3.5 + 1.2],
  // The choices in words, read and decided one by one.
  'work 1': '*v*',
  'work 3': '*x* = 5 − *y*',
  'practice 1': '*x* = *y* − *w*',
  'practice 2': '*x* = *ry*',
  'practice 3': '*x* = [[*y* + *t*/3]]',
  'practice 4': '*w* = [[*A*/*l*]]',
  'practice 7': '*b* = [[2*A*/*h*]]',
  'practice 8': '*u* = *v* − *at*',
  'practice 9': '*x* = [[*y*/4]] − 1',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  // Numbers that fit the first line fit every line after it.
  const at = [
    { y: 4, x: 12 },
    { y: 15, k: 3, x: 5 },
    { y: 13, x: 5, t: 3 },
    { y: 1, x: 12, r: 3 },
  ];
  data.moves.forEach((t, i) => {
    assert.equal(t.lines.length, t.moves.length + 1);
    for (const l of t.lines) assert.ok(holdsAt(l, at[i]), `${t.q}: ${l}`);
    for (const m of t.moves) assert.equal(m.filter((x) => !x[1]).length, 1, t.q);
  });
  onlyTrue(data.work[2], { y: 2, x: 3 });
  const p = data.practice;
  onlyTrue(p[0], { y: 7, w: 3, x: 4 });
  onlyTrue(p[1], { y: 3, r: 4, x: 12 });
  onlyTrue(p[2], { y: 12, t: 3, x: 5 });
  onlyTrue(p[3], { A: 24, l: 8, w: 3 });
  onlyTrue(p[6], { A: 15, b: 6, h: 5 });
  onlyTrue(p[7], { v: 22, u: 10, a: 4, t: 3 });
  onlyTrue(p[8], { y: 28, x: 6 });
});
