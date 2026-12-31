// The lab "Other nth terms": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab } from '../../../../tooling/labs/plain-check.mjs';
import { fits, numbers, termsOf } from '../../../../tooling/labs/sequence-check.mjs';

const hand = {
  'work 3': [300 - 11, Math.sqrt(300 - 11)],
  'practice 1': termsOf,
  'practice 3': [Math.sqrt(151 - 30)],
  'practice 4': [Math.round(Math.cbrt(1728))],
  'practice 7': termsOf,
  'practice 9': termsOf,
  // The choices in words, read and decided one by one.
  'work 1': '[[*n*/7]]',
  'work 2': '[[*n*/8]]',
  'practice 2': '*n*³ − 1',
  'practice 5': 'No, 90 is not a square number',
  'practice 6': '[[3/4]]',
  'practice 8': 'The 14th term of [[*n*/20]]',
  'practice 10': '[[1/2]]',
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
  only(data.work[0], numbers(data.work[0].eq));
  only(data.work[1], numbers(data.work[1].eq));
  only(data.practice[1], [0, 7, 26, 63]);
  assert.equal(12 ** 3, 1728);
  assert.notEqual(Math.sqrt(80 + 10) % 1, 0);
  assert.equal(calc(data.practice[5].options[0]), 9 / 12);
  const sizes = data.practice[7].options.map((o) => {
    const [, n, term] = /^The (\d+)th term of (.+)$/.exec(o);
    return calc(term, { n: Number(n) });
  });
  assert.equal(sizes.indexOf(Math.min(...sizes)), data.practice[7].a);
  assert.ok(fits('[[*n*/20]]', numbers(data.practice[9].eq)));
  assert.equal(calc(data.practice[9].options[0]), 10 / 20);
});
