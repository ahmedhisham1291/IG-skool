// The lab "Rounding to decimal places": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, slotsOf } from '../../../../tooling/labs/plain-check.mjs';

/** Rounds a number written as text, digit by digit, and keeps its zeros. */
const round = (text, places) => {
  const [whole, rest = ''] = text.split('.');
  const digits = BigInt(whole + rest.padEnd(places, '0').slice(0, places));
  const up = Number(rest[places] ?? 0) >= 5 ? 1n : 0n;
  const all = String(digits + up).padStart(places + 1, '0');
  return `${all.slice(0, -places)}.${all.slice(-places)}`;
};
/** "Round ... to n decimal places." again from its own words. */
const again = (q) => {
  const [, n, d] = /^Round (\S+) to (\d)/.exec(q.q);
  assert.equal(slotsOf(q)[0], Number(round(n, Number(d))), q.q);
  return slotsOf(q);
};
const hand = {
  'work 1': [0.048, 0.05],
  'work 2': '7.3020',
  'work 3': [Number(round(String(20 / 7), 3)), Number(round(String(20 / 7), 1))],
  'work 4': [3 + 1],
  'practice 1': [Math.round(34.782) * 10, Math.round(347.82)],
  'practice 2': again,
  'practice 3': again,
  'practice 4': ['474'.length],
  'practice 5': (o) => round(o, 1) === '4.6',
  'practice 6': [(23 + 24) / 20],
  'practice 7': round('5.3847', 2),
  'practice 8': '3.333 m',
  'practice 9': [3.7, (23 + 13) / 10],
  'practice 10': round('59.997', 2),
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.round) {
    const [, n, d] = /^Round (\S+) to (\d)/.exec(t.q);
    assert.deepEqual([n, Number(d)], [t.n, t.d]);
    assert.ok(t.n.split('.')[1].length > t.d, t.q);
    assert.deepEqual(
      t.opts.filter((o) => !o[1]).map((o) => o[0]),
      [round(t.n, t.d)],
      t.q,
    );
  }
  assert.deepEqual([round('0.04827', 3), round('0.04827', 2)], ['0.048', '0.05']);
  assert.equal(round('7.30196', 4), '7.3020');
  assert.equal(round(String(13 / 6), 3), '2.167');
  assert.equal(round('16.4738', 3), '16.474');
  assert.equal(round('3.67', 1), '3.7');
  assert.equal(round(round('5.3847', 3), 2), '5.39', 'rounding twice goes wrong');
  assert.ok(round('2.35', 1) === '2.4' && round('2.3499', 1) === '2.3');
});
