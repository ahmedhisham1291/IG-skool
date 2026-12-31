// The lab "Lists and tree diagrams": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';

/** Every line of n signs, in order; once: a sign is not used again. */
const lines = (signs, n, once = false) =>
  n === 0
    ? ['']
    : lines(signs, n - 1, once).flatMap((p) =>
        [...signs].filter((c) => !once || !p.includes(c)).map((c) => p + c),
      );

const hand = {
  'list 2': [lines('2358', 2, true).length],
  'list 3': (q) => {
    assert.deepEqual(q.pic[1].slice(1).flat().map(String).sort(), lines('2358', 2, true).sort());
    return [lines('2358', 2, true).filter((n) => n.includes('3')).length];
  },
  'practice 1': [lines('RGB', 2).length],
  'practice 2': [lines('RGB', 2).filter((o) => o.includes('G')).length],
  'practice 3': [lines('RGB', 2).filter((o) => o !== 'GG').length],
  'practice 6': [lines('2358', 3, true).length],
  'practice 7': [lines('2358', 3, true).filter((n) => Number(n) % 5 !== 0).length],
  'practice 9': [lines('2358', 2).length],
  'practice 10': () => {
    const all = lines('358', 3, true).map(Number);
    return [all.length, all.filter((n) => n > 500).length, all.filter((n) => n % 2 === 0).length];
  },
  // The choices in words, read and decided one by one.
  'list 1': '436',
  'practice 4': 'One of each can happen in two ways',
  'practice 5': '[[7/8]]',
  'practice 8': 'No, there are 24 again',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  assert.deepEqual(lines('346', 3, true).slice(0, 3), ['346', '364', '436']);
  assert.equal(lines('HT', 3).filter((o) => o.includes('H')).length, 7);
  assert.equal(lines('2358', 4, true).length, 24);
  const heads = (o) => [...o].filter((c) => c === 'H').length;
  const fits = [(o) => heads(o) === 1, (o) => heads(o) === 2, (o) => Number(o) % 2 === 0];
  data.tree.forEach((t, i) => {
    const all = lines(t.levels[0].join(''), t.levels.length, t.once);
    assert.equal(t.all, all.length);
    assert.deepEqual(t.hit, all.filter(fits[i]));
  });
});
