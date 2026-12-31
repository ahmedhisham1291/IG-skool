// The lab "Sequences that go down": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { same } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';
import { fits, numbers, termsOf } from '../../../../tooling/labs/sequence-check.mjs';

/** The sequence in the question has this nth term; gives the answer back. */
const nth = (q, term, answer) => {
  assert.ok(fits(term, numbers(/term of (.+)\.$/.exec(q.q)[1])), q.q);
  return answer;
};

const hand = {
  'work 1': (q) => nth(q, '56 − 6*n*', [6, 56, 56, 6]),
  'work 2': (q) => {
    assert.ok(q.parts[0].startsWith('1st'));
    return termsOf({ ...q, q: q.q.replace('10th', 'last') });
  },
  'practice 1': (q) => nth(q, '32 − 2*n*', [32, 2]),
  'practice 2': (q) => nth(q, '12.7 − 0.3*n*', [12.7, 0.3]),
  'practice 3': termsOf,
  'practice 4': termsOf,
  'practice 6': [60 - 8, (60 - 8) / 4],
  'practice 8': (t) => same(t, '[[*n*/4]]'),
  'practice 9': () => {
    const n = [...Array(20).keys()].find((k) => 20 - 3 * k < 0);
    return [n, 20 - 3 * n];
  },
  'practice 10': [40 - 2 * 15, 12 / 2 + 5],
  // The choices in words, read and decided one by one.
  'work 3': '[[1/3]]*n* + 3[[2/3]]',
  'practice 5': '1.5 − 2.5*n*',
  'practice 7': 'No, 41 does not divide by 3',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.fit) {
    const value = (k) => t[k].want ?? t[k];
    const term = `${value('a')}*n*^{${value('p')}} + ${value('b')}`
      .replaceAll('-', '−')
      .replace('+ −', '− ');
    assert.ok(fits(term, t.list), t.q);
    for (const k of ['a', 'p', 'b'].filter((n) => t[n].by)) {
      const r = t[k];
      assert.ok(
        r.want >= r.from && r.want <= r.to && Number.isInteger((r.want - r.start) / r.by),
        k,
      );
    }
  }
  const only = (q, list) =>
    q.options.forEach((o, i) => assert.equal(fits(o, list), i === q.a, `${q.q}: ${o}`));
  only(data.work[2], numbers(data.work[2].eq));
  only(data.practice[4], [-1, -3.5, -6, -8.5]);
  assert.notEqual((47 - 6) % 3, 0);
});
