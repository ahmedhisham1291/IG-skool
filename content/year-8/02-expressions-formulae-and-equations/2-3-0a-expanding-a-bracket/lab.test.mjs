// The lab "Expanding a bracket": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { onlyOne, proved, same } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 2': proved,
  'work 3': proved,
  'practice 1': proved,
  'practice 2': proved,
  'practice 4': proved,
  'practice 9': proved,
  'practice 7': (t) => same(t, '4*y*(5 + 6*y*)'),
  'practice 8': [4 * 2, 4 * 1],
  'practice 10': [28 / 4],
  // The choices in words, read and decided one by one.
  'practice 3': 'No, 4*a* − 28 and 28 − 4*a*',
  'practice 5': '3*m*² + 15*mx*',
  'practice 6': '−2*x* + 12',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.boxes) {
    t.top.forEach((x, i) =>
      assert.ok(same(`${t.side}(${x.replace('+ ', '')})`, t.in[i].replace('+ ', '')), x),
    );
    assert.ok(same(t.eq[0], t.in.join(' ')) && t.eq[1].split(' = ').every((s) => same(s, t.eq[0])));
    for (const [place, tiles] of t.asks) {
      const right = place === 'side' ? t.side : t[place.slice(0, -1)][Number(place.slice(-1))];
      assert.deepEqual(
        tiles.filter((x) => !x[1]).map((x) => x[0]),
        [right],
        t.eq[0],
      );
    }
  }
  assert.ok(same('4(*a* − 7)', '4*a* − 28') && same('4(7 − *a*)', '28 − 4*a*'));
  onlyOne(data.practice[4], '3*m*(*m* + 5*x*)');
  onlyOne(data.practice[5], '−2(*x* − 6)');
});
