// The lab "Second differences": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLab } from '../../../../tooling/labs/plain-check.mjs';
import {
  differences,
  fits,
  kind,
  numbers,
  termsOf,
} from '../../../../tooling/labs/sequence-check.mjs';

/** The sequence in the question has this nth term; gives the answer back. */
const nth = (q, term, answer) => {
  assert.ok(fits(term, numbers(/term of (.+)\.$/.exec(q.q)[1])), q.q);
  return answer;
};

const hand = {
  'work 1': (q) => {
    assert.deepEqual(q.pic[1][0].slice(1), [1, 4, 9, 16]);
    assert.ok(fits('*n*² + 4', q.pic[1][1].slice(1)));
    return [4];
  },
  'work 2': (q) => nth(q, '*n*² − 3', [3]),
  'work 3': termsOf,
  'practice 1': (t) => kind(numbers(t)) === 'quadratic',
  'practice 2': (q) => {
    const list = numbers(q.parts[0].slice(0, -2));
    const [first, second] = [differences(list), differences(differences(list))];
    assert.equal(kind(list), 'quadratic');
    return [list.at(-1) + first.at(-1) + second[0]];
  },
  'practice 3': (q) => nth(q, '*n*² + 9', [9]),
  'practice 4': (q) => nth(q, '*n*² − 7', [7]),
  'practice 5': termsOf,
  'practice 6': termsOf,
  'practice 7': termsOf,
  'practice 8': (q) => [10 * 10 + q.pic[1].extra],
  'practice 10': termsOf,
  // The choices in words, read and decided one by one.
  'practice 9': '*n*² − 8 starts with a negative number',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.jump) {
    const right = t.kinds.filter(([, why]) => why === '').map(([name]) => name.toLowerCase());
    assert.deepEqual(right, [
      t.deep === 2 || kind(t.list) === 'linear' ? kind(t.list) : 'non-linear',
    ]);
  }
  assert.ok(fits('*n*² + 8', [9, 12, 17, 24]));
  assert.ok(1 - 8 < 0);
});
