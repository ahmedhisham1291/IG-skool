// The lab "Expanding brackets": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { filled, proved, same } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 1': proved,
  'work 2': proved,
  'practice 2': proved,
  'practice 3': proved,
  'practice 4': proved,
  'practice 9': proved,
  'practice 10': proved,
  'practice 1': [8, 8 * 6],
  'work 3': [6 * 3, 6, 18 - 5],
  'practice 5': '16 and 6*x* are not like terms',
  'practice 7': 'No: 6*t* − 27 and 27 − 6*t*',
  'practice 6': (t) => same(t, '12*y* + 36'),
  'practice 8': (q) => {
    const [area, round] = filled(q).map((l) => l.split(': ')[1]);
    assert.ok(same(area, '6(2*x* + 5)') && same(round, '2(2*x* + 5) + 12'));
    return [6 * 2, 6 * 5, 2 * 2, 2 * 5 + 2 * 6];
  },
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.boxes) {
    assert.ok(same(t.eq[0], t.in.join(' ')) && t.eq[1].split(' = ').every((s) => same(s, t.eq[0])));
    for (const [place, tiles] of t.asks) {
      const i = Number(place.slice(-1));
      const top = t.top[i].replace(/^([+−]) /, '$1').replace('+', '');
      assert.ok(same(`${t.side}(${top})`, t.in[i].replace(/^([+−]) /, '$1').replace('+', '')), t.q);
      assert.deepEqual(
        tiles.filter((x) => !x[1]).map((x) => x[0]),
        [t.in[i]],
        t.q,
      );
    }
  }
  assert.ok(same('6(*x* + 3) − 5', '6*x* + 13'));
  assert.ok(same('3(2*t* − 9)', '6*t* − 27') && !same('6*t* − 27', '27 − 6*t*'));
});
