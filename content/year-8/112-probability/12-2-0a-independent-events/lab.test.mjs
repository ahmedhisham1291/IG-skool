// The lab "Independent events": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab, upTo } from '../../../../tooling/labs/plain-check.mjs';

/** Exactly one tile of a step is right, and it is this one. */
const rightKind = (t, name) =>
  assert.deepEqual(
    t.kinds.filter(([, why]) => why === '').map(([words]) => words),
    [name],
    t.q,
  );
const tidy = (n) => Math.round(n * 1e9) / 1e9;
const share = (list, f) => tidy(list.filter(f).length / list.length);
const EVEN = [2, 4, 6];
const DICE = {
  'red is even': (red) => red % 2 === 0,
  'red is odd': (red) => red % 2 === 1,
  'red is 6': (red) => red === 6,
  'blue is odd': (red, blue) => blue % 2 === 1,
  'blue is 6': (red, blue) => blue === 6,
  'the total is 12': (red, blue) => red + blue === 12,
  'both show the same number': (red, blue) => red === blue,
};
/** How many of the 4 cards in LION, and of the 4 others, have a letter of this word. */
const inWord = (q, word) => {
  assert.ok(q.q.includes(word));
  const cards = q.pic[1];
  const lion = cards.filter((c) => 'LION'.includes(c));
  const rest = cards.filter((c) => !'LION'.includes(c));
  assert.deepEqual([lion.length, rest.length], [4, 4]);
  return [lion, rest].map((l) => l.filter((c) => word.includes(c)).length);
};

const hand = {
  'work 1': [3, 3 + 2],
  'work 2': [3 - 1, 3 + 2 - 1],
  'practice 1': (t) => {
    const [a, b] = t.split('; ').map((e) => DICE[e.toLowerCase()]);
    const all = upTo(6).flatMap((red) => upTo(6).map((blue) => [red, blue]));
    const part = all.filter((r) => a(...r));
    return tidy(share(all, (r) => b(...r)) - share(part, (r) => b(...r))) === 0;
  },
  'practice 3': [upTo(6).filter((n) => n > 4).length, EVEN.filter((n) => n > 4).length],
  'practice 4': [upTo(6).filter((n) => n < 4).length, EVEN.filter((n) => n < 4).length],
  'practice 6': [2 - 1, 2],
  'practice 8': (q) => inWord(q, 'GIRL'),
  'practice 9': (q) => inWord(q, 'TIGER'),
  'practice 10': [5 - 1, 3, 5 - 2],
  // The choices in words, read and decided one by one.
  'work 3': 'It rains in the morning. You carry an umbrella in the morning.',
  'practice 2': 'No, when A happens, B cannot happen',
  'practice 5': 'Exactly [[1/2]]',
  'practice 7': 'Yes, it is always 2 girls out of 6 names',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.given) {
    const part = t.items.filter(([, inside]) => inside);
    const change = share(t.items, (b) => b[2]) !== share(part, (b) => b[2]);
    rightKind(t, change ? 'Yes' : 'No');
    for (const [text, inside, fits] of t.items) {
      const n = Number(text);
      assert.equal(fits, t.event === 'it is a 4' ? n === 4 : n % 3 === 0, t.q);
      if (t.part === 'even') assert.equal(inside, n % 2 === 0, t.q);
    }
  }
  assert.equal(data.given[0].items.filter(([, white]) => white).length, 4);
  assert.deepEqual([data.given[1].items.length, data.given[2].items.length], [10, 12]);
});
