// The lab "Mutually exclusive events": every answer is worked out again here (docs/adr/0156).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { calc } from '../../../../tooling/labs/algebra-check.mjs';
import { checkLab, isPrime, upTo } from '../../../../tooling/labs/plain-check.mjs';

/** Exactly one tile of a step is right, and it is this one. */
const rightKind = (t, name) =>
  assert.deepEqual(
    t.kinds.filter(([, why]) => why === '').map(([words]) => words),
    [name],
    t.q,
  );
const tidy = (n) => Math.round(n * 1e9) / 1e9;
const EVENTS = {
  even: (n) => n % 2 === 0,
  odd: (n) => n % 2 === 1,
  'an odd number': (n) => n % 2 === 1,
  prime: isPrime,
  'multiple of 3': (n) => n % 3 === 0,
  'a multiple of 3': (n) => n % 3 === 0,
  'multiple of 4': (n) => n % 4 === 0,
  'multiple of 5': (n) => n % 5 === 0,
  'a multiple of 2': (n) => n % 2 === 0,
  'less than 3': (n) => n < 3,
  'less than 4': (n) => n < 4,
  'more than 4': (n) => n > 4,
  'more than 8': (n) => n > 8,
  'a 1': (n) => n === 1,
  'a 2': (n) => n === 2,
  'a 6': (n) => n === 6,
};
/** On one dice no number is in both. */
const never = (...names) => {
  const [a, b] = names.map((n) => EVENTS[n.toLowerCase()]);
  return !upTo(6).some((n) => a(n) && b(n));
};

const hand = {
  'work 1': (q) => {
    const [, red, blue] = q.pic[1][1];
    return [tidy(1 - red - blue), tidy(1 - blue)];
  },
  'work 2': [tidy(0.3 + 0.45), tidy(1 - 0.3 - 0.45)],
  'practice 1': (q) => {
    const balls = q.pic[1];
    const count = (f) => balls.filter(f).length;
    assert.equal(balls.length, 12);
    return [count((n) => n === 6), count((n) => n !== 6), count((n) => n % 2 === 1)];
  },
  'practice 2': [tidy(0.2 + 0.3), tidy(1 - 0.2 - 0.3 - 0.15)],
  'practice 3': [100 - 25 - 55, 100 - 25],
  'practice 4': [12 + 7, 40 - 12 - 10],
  'practice 5': (q) => {
    const known = q.pic[1][1].filter((v) => typeof v === 'number');
    const red = tidy((1 - known.reduce((a, b) => a + b, 0)) / 2);
    return [red, tidy(1 - red)];
  },
  'practice 7': (t) => never(...t.split('; ')),
  'practice 8': [
    upTo(50).filter((n) => n % 8 !== 0).length,
    upTo(50).filter((n) => !String(n).includes('4')).length,
  ],
  'practice 9': () => {
    const totals = upTo(6).flatMap((a) => upTo(6).map((b) => a + b));
    const [a, b] = [(n) => n % 4 === 0, (n) => n === 7].map((f) => totals.filter(f).length);
    assert.deepEqual([a, b], [9, 6]);
    return [a + b, 36 - a - b];
  },
  // The choices in words, read and decided one by one.
  'work 3': 'A 2, or an odd number',
  'practice 6': '[[1/2]]',
  'practice 10': '12 is counted twice',
};

test('every answer of the lab is right', () => {
  const data = checkLab(new URL('./lab.html', import.meta.url), hand);
  for (const t of data.either) {
    assert.deepEqual(t.a[1], upTo(t.upTo).filter(EVENTS[t.a[0]]));
    assert.deepEqual(t.b[1], upTo(t.upTo).filter(EVENTS[t.b[0]]));
    rightKind(t, t.a[1].some((n) => t.b[1].includes(n)) ? 'Yes' : 'No, never');
  }
  data.work[2].options.forEach((o, i) =>
    assert.equal(never(...o.split(', or ')), i === data.work[2].a, o),
  );
  data.practice[5].options.forEach((o, i) =>
    assert.equal(
      Math.abs(calc(o) - (1 - (1 - 4 / 5) - (1 - 7 / 10))) < 1e-9,
      i === data.practice[5].a,
    ),
  );
  const three = upTo(20).filter((n) => n % 3 === 0);
  const four = upTo(20).filter((n) => n % 4 === 0);
  assert.deepEqual([three.length, four.length], [6, 5]);
  assert.deepEqual(
    three.filter((n) => four.includes(n)),
    [12],
  );
});
