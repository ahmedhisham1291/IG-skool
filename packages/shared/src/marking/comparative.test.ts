// A comparative word after the number (docs/adr/0119): the stem's own "more", "longer" or
// "fewer" is accepted; the value and the unit are still checked; exact keys are unchanged (mcq answers are option ids, never text).
import { describe, expect, it } from 'vitest';

import { dropComparative } from './comparative.ts';
import { mark } from './mark.ts';

const numeric = { type: 'numeric', marks: 1 } as const;
const exact = { type: 'exact', marks: 1 } as const;
const result = (q: typeof numeric | typeof exact, key: object, text: string) => {
  const r = mark(q, key, { text });
  return { correct: r.isCorrect, feedback: r.feedback };
};
const RIGHT = { correct: true, feedback: 'correct' };

describe('numeric: a comparative word after the number', () => {
  const players = { value: 4, units: ['players'] };
  const minutes = { value: 2.5, units: ['minutes'], allow_fraction: true };

  it.each(['4 more', '4 more players', '4 players more', '4 MORE', '4 fewer', '4 fewer players'])(
    'accepts %s for 4 players',
    (text) => expect(result(numeric, players, text)).toEqual(RIGHT),
  );

  it.each([
    '2.5 minutes longer',
    '2.5 longer',
    '2.5 min longer',
    '2 1/2 minutes longer',
    '2.5 more minutes',
  ])('accepts %s for 2.5 minutes', (text) => expect(result(numeric, minutes, text)).toEqual(RIGHT));

  it('accepts a comparative with a key that has no units', () => {
    expect(result(numeric, { value: 12 }, '12 more')).toEqual(RIGHT);
  });

  it.each([
    ['5 more', 'incorrect'],
    ['5 more players', 'incorrect'],
    ['-4 fewer', 'incorrect'],
    ['40 more', 'incorrect'],
  ])('still marks a wrong value wrong: %s', (text, feedback) => {
    expect(result(numeric, players, text)).toEqual({ correct: false, feedback });
  });

  it.each(['4 more kg', '4 kg more', '4 kg longer'])(
    'still marks a wrong unit wrong: %s',
    (text) => {
      expect(result(numeric, players, text)).toEqual({ correct: false, feedback: 'wrong_unit' });
    },
  );

  it('keeps unit_required: a comparative is not a unit', () => {
    const key = { value: 4, units: ['players'], unit_required: true };
    expect(result(numeric, key, '4 more')).toEqual({ correct: false, feedback: 'missing_unit' });
    expect(result(numeric, key, '4 more players')).toEqual(RIGHT);
  });

  it('does not take a word that only starts like one, or two comparatives', () => {
    expect(result(numeric, players, '4 moreover').correct).toBe(false);
    expect(result(numeric, players, '4more').correct).toBe(false);
    expect(result(numeric, players, '4 more more').correct).toBe(false);
  });
});

describe('the rule leaves other types alone', () => {
  it('exact keys do not drop a comparative', () => {
    expect(result(exact, { accepted: ['4'] }, '4 more').correct).toBe(false);
    expect(result(exact, { accepted: ['4'] }, '4')).toEqual(RIGHT);
  });
});

describe('dropComparative', () => {
  it.each([
    ['4 more', '4'],
    ['4 more players', '4 players'],
    ['2.5 minutes longer', '2.5 minutes'],
    ['(2+2) more', '(2+2)'],
    ['more 4', 'more 4'],
    ['4', '4'],
    ['x more', 'x more'],
  ])('%s -> %s', (text, want) => expect(dropComparative(text)).toBe(want));
});
