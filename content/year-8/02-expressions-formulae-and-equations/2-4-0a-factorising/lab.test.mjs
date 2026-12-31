// The lab "Factorising": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { filled, onlyOne, proved, same } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

const hand = {
  'work 1': proved,
  'work 2': proved,
  'practice 1': proved,
  'practice 2': proved,
  'practice 4': proved,
  'practice 6': proved,
  'practice 7': proved,
  'practice 9': (q) => {
    for (const l of filled(q)) assert.ok(same(l.split(': ')[1], '4(2*x* + 3) + 2(*x* − 1)'), l);
    return [8 + 2, 12 - 2, 10, 1];
  },
  'practice 10': (q) => {
    assert.ok(same(`6*b*(${filled(q)[0]})`, '12*b*² − 30*b*'));
    return [12 / 6, 30 / 6];
  },
  'practice 5': [18 / 2, 8 / 2, 18 / 2 - 4, 8 / 2],
  // The choices in words, read and decided one by one.
  'work 3': 'No, 6 and 9 still have a common factor',
  'practice 3': '*m*(7*m* + 1)',
  'practice 8': '8*x*(3 + 4*x*)',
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
  onlyOne(data.practice[2], '7*m*² + *m*');
  assert.ok(same('2(5*d* + 4) + 2 × 4*d*', '18*d* + 8'));
  // All four are equal, but only one bracket has nothing left to take out.
  const { options } = data.practice[7];
  for (const o of options) assert.ok(same(o, '24*x* + 32*x*²'), o);
});
