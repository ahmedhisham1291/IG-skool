// The lab "Cube numbers and cube roots": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 1': [6 ** 2, 6 ** 3],
  'work 2': [Math.cbrt(1000), Math.sqrt(100)],
  'practice 1': [2 ** 3],
  'practice 2': (q) => [q.pic[1] ** 3],
  'practice 3': [Math.cbrt(125)],
  'practice 4': [4 ** 3 - 4 ** 2],
  'practice 5': [Math.cbrt(27) + Math.cbrt(8)],
  'practice 6': [7 ** 3],
  'practice 7': '5^{3}',
  'practice 8': '5 and 6',
  'practice 9': [4, 70 - 4 ** 3],
  'practice 10': 'It is 8 times as large',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.side)
    assert.ok(t.q.includes(String(t.want ** 3)) && t.want !== t.from && t.want <= 6, t.q);
  const whole = (x) => Math.abs(x - Math.round(x)) < 1e-9;
  for (const [text, group] of data.kind[0].items) {
    const [square, cube] = [whole(Math.sqrt(Number(text))), whole(Math.cbrt(Number(text)))];
    assert.equal(group, square && cube ? 2 : cube ? 1 : square ? 0 : -1, text);
  }
  assert.ok(5 ** 3 > Math.max(11 ** 2, 10 ** 2, 4 ** 3) && 5 ** 3 < 170 && 170 < 6 ** 3);
  assert.ok(5 ** 3 > 70 && 4 ** 3 === 8 * 2 ** 3);
});
