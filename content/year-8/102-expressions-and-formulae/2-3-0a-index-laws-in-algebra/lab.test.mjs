// The lab "Index laws in algebra": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { filled, onlyOne, same } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab, slotsOf } from '../../../../tooling/labs/plain-check.mjs';

/** The last line of the answer means the same as this. */
const ends = (meaning) => (q) => {
  const last = filled(q)
    .at(-1)
    .replace(/^(?:Answer: |= )/, '')
    .replace(/^(\d+) over (.+)$/, '$1 ÷ ($2)');
  assert.ok(same(last, meaning), `${q.q} ${last}`);
  return slotsOf(q);
};
/** "Simplify ... ." proved from its own words. */
const simplified = (q) =>
  ends(/^Simplify (.+?)\.(?: |$)/.exec(q.q)[1].replace(/ ÷ (\S+)$/, ' ÷ ($1)'))(q);

const hand = {
  'work 1': (q) => [12 / 3, 7 - 2, ...simplified(q).slice(2)],
  'work 2': (q) => {
    for (const l of filled(q)) assert.ok(same(...l.split(' = ')), l);
    return slotsOf(q);
  },
  'work 3': (q) => [9 / 3, 3 - 8, simplified(q)[2]],
  'work 4': (q) => [3 ** 3, 4 * 3, ...simplified(q).slice(2)],
  'practice 1': simplified,
  'practice 2': (o) => {
    const [a, b] = o.split(' = ');
    return same(a, b);
  },
  'practice 3': simplified,
  'practice 4': simplified,
  'practice 5': simplified,
  'practice 6': '[[*x*^{6}/4]]',
  'practice 7': simplified,
  'practice 8': (q) => {
    assert.ok(same(filled(q)[0], '*y*^{3} ÷ *y*^{8}'));
    return simplified(q);
  },
  'practice 9': '1',
  'practice 10': (o) => same(o.replace(/ ÷ (.+)$/, ' ÷ ($1)'), '6*x*^{8}'),
  'practice 11': (q) => {
    const [n] = slotsOf(q);
    assert.ok(same(`8*w*^{${n}} ÷ (2*w*^{3})`, '4*w*^{6}'));
    return [n];
  },
  'practice 12': (q) => {
    const [top, below] = filled(q).map((l) => l.replace(/^.*: /, ''));
    assert.ok(same(top, '2*n*^{2} × 3*n*^{5}') && same(below, '(2*n*)^{2}'));
    return simplified(q);
  },
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.factor) {
    const all = t.rows.map(([n, k]) => `${n}*${t.letter}*^{${k}}`).join(' × ');
    assert.ok(same(/^Write (.+?) as /.exec(t.q)[1], all), t.q);
    for (const [words, why] of t.tiles) assert.equal(same(words, all), why === '', words);
  }
  for (const t of data.cancel) {
    const mine = `*${t.base}*^{${t.up}} ÷ *${t.base}*^{${t.down}}`;
    assert.ok(same(/^Write (.+?) as /.exec(t.q)[1], mine), t.q);
  }
  onlyOne(data.practice[5], '5*x*^{8} ÷ (20*x*^{2})');
  onlyOne(data.practice[8], '*c*^{6} ÷ *c*^{6}');
});
