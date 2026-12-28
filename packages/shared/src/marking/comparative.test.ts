// A comparative word after a numeric answer, for keys that opt in (docs/adr/0119): the stem's own
// word is accepted, the opposite word is incorrect, a split number is never re-joined, and a key
// without `comparatives` marks exactly as before.
import { describe, expect, it } from 'vitest';

import { splitComparative } from './comparative.ts';
import { mark } from './mark.ts';

const numeric = { type: 'numeric', marks: 1 } as const;
const exact = { type: 'exact', marks: 1 } as const;
const result = (q: typeof numeric | typeof exact, key: object, text: string) => {
  const r = mark(q, key, { text });
  return { correct: r.isCorrect, feedback: r.feedback };
};
const RIGHT = { correct: true, feedback: 'correct' };
const more = (key: object) => ({ ...key, comparatives: ['more'] });

describe('a key with comparatives: ["more"]', () => {
  const players = more({ value: 4, units: ['players'] });

  it.each([
    '4 more',
    '4 more players',
    '4 players more',
    '4 MORE',
    '4 more.',
    'x = 4 more players',
    '٤ more',
    '4',
    '4 players',
  ])('accepts %s for 4 players', (text) => expect(result(numeric, players, text)).toEqual(RIGHT));

  it.each([
    [more({ value: 20, units: ['%'] }), '20% more'],
    [more({ value: 3, units: ['EGP'] }), 'EGP 3 more'],
    [more({ value: 3, units: ['EGP'] }), '3 more EGP'],
    [more({ value: 3, units: ['$'] }), '$3 more'],
    [more({ value: 4000 }), '4,000 more'],
    [more({ value: 400000 }), '4 × 10^5 more'],
    [more({ value: 1.5, allow_fraction: true }), '1 1/2 more'],
    [
      { value: 2.5, units: ['minutes'], allow_fraction: true, comparatives: ['longer'] },
      '2.5 minutes longer',
    ],
    [
      { value: 2.5, units: ['minutes'], allow_fraction: true, comparatives: ['longer'] },
      '2 1/2 min longer',
    ],
    [{ value: 3, units: ['EGP'], comparatives: ['cheaper'] }, 'EGP 3 cheaper'],
    [{ value: 3, units: ['EGP'], comparatives: ['cheaper'] }, '3 cheaper EGP'],
  ])('accepts the fair form %#', (key, text) => expect(result(numeric, key, text)).toEqual(RIGHT));

  it.each(['4 fewer', '4 less', '4 fewer players', '4 LESS players'])(
    'marks the opposite word incorrect: %s',
    (text) => {
      expect(result(numeric, players, text)).toEqual({ correct: false, feedback: 'incorrect' });
    },
  );

  it.each([
    ['5 more', 'incorrect'],
    ['5 more players', 'incorrect'],
    ['5 players more', 'incorrect'],
    ['-4 more', 'incorrect'],
    ['−4 more players', 'incorrect'],
    ['5 more kg', 'wrong_unit'],
    ['5 more 500', 'wrong_unit'],
    ['±4 more', 'invalid'],
    ['0.4 more', 'incorrect'],
    ['40 more', 'incorrect'],
  ])('still marks a wrong value wrong: %s', (text, feedback) => {
    expect(result(numeric, players, text)).toEqual({ correct: false, feedback });
  });

  it.each([
    '-4 more',
    '−4 more',
    'x = -4 more',
    '–4 more',
    '—4 more',
    '‐4 more',
    '‑4 more',
    '±4 more',
  ])('gives no sign leniency: %s', (text) => {
    expect(result(numeric, players, text).correct).toBe(false);
    expect(result(numeric, more({ value: -4 }), text).correct).toBe(false);
  });

  it.each(['4 more kg', '4 kg more', '3 EGP more'])(
    'still marks a wrong unit wrong: %s',
    (text) => {
      expect(result(numeric, players, text)).toEqual({ correct: false, feedback: 'wrong_unit' });
    },
  );

  it.each([
    [more({ value: 4500 }), '4 more 500'],
    [more({ value: 12345 }), '12 more 345'],
    [more({ value: 4.5, allow_fraction: true }), '4 more 1/2'],
    [more({ value: 37.5, allow_fraction: true }), '37 more 1/2'],
    [{ value: 1000, comparatives: ['less'] }, '1 less 000'],
    [more({ value: 45 }), '4 more 5'],
  ])('never re-joins a split number %#', (key, text) =>
    expect(result(numeric, key, text).correct).toBe(false),
  );

  it.each([
    '4 more than 3',
    '4 or more',
    'more than 4',
    'at least 4',
    '4 more than',
    '4 more more',
    '4 mоre',
    '4\u200bmore',
    '4moreover',
    '4more',
    '4 more!',
  ])('refuses %s', (text) => expect(result(numeric, players, text).correct).toBe(false));

  it.each([
    [more({ value: 1000 }), '1 more ٠٠٠'],
    [more({ value: 1000 }), '١ more ٠٠٠'],
    [more({ value: 4500 }), '4 more ۵۰۰'],
    [more({ value: 1000 }), '1 more ×10^3'],
    [more({ value: 1000 }), '1 more x 10^3'],
    [more({ value: 400000 }), '4 more x 10^5'],
    [more({ value: 37.5, allow_fraction: true }), '37 more ½'],
    [more({ value: 4.5 }), '4 more .5'],
    [more({ value: 4000 }), '4 more ,000'],
    [more({ value: 4000, units: ['cm'], unit_required: true }), '4 more 000 cm'],
  ])('never joins any form of number after the word %#', (key, text) =>
    expect(result(numeric, key, text).correct).toBe(false),
  );

  it.each([
    ['more 4 less', ['less']],
    ['more 4 more', ['more']],
    ['less 4 more', ['more']],
    ['4 more goals more', ['more']],
    ['١ more goals more', ['more']],
    ['٤ more more', ['more']],
  ])('refuses a second comparative word anywhere: %s', (text, comparatives) => {
    const key = { value: 4, units: ['goals', 'more', 'more goals'], comparatives };
    expect(result(numeric, key, text).correct).toBe(false);
  });

  it('reads Arabic digits like ASCII ones', () => {
    expect(result(numeric, players, '٤ more players')).toEqual(RIGHT);
    expect(result(numeric, players, '۴ more')).toEqual(RIGHT);
    expect(result(numeric, players, '٤ fewer')).toEqual({ correct: false, feedback: 'incorrect' });
  });

  it.each(['4 greater', '4 bigger', '4 larger', '4 later', '4 farther', '4 faſter'])(
    'gives a word that is not listed and not an opposite the verdict as typed: %s',
    (text) => {
      const asTyped = result(numeric, { value: 4, units: ['players'] }, text);
      expect(result(numeric, players, text)).toEqual(asTyped);
      expect(asTyped.feedback).not.toBe('incorrect');
    },
  );

  it('does not tell a right distance with a synonym that it is wrong', () => {
    const further = { value: 6, units: ['km'], comparatives: ['further'] };
    expect(result(numeric, further, '6 km farther')).toEqual(
      result(numeric, { value: 6, units: ['km'] }, '6 km farther'),
    );
    expect(result(numeric, further, '6 km further')).toEqual(RIGHT);
  });

  it.each([
    [['longer'], '4 shorter'],
    [['taller'], '4 shorter'],
    [['higher'], '4 lower'],
    [['less'], '4 more'],
    [['cheaper'], '4 dearer'],
    [['earlier'], '4 later'],
  ])('marks an opposite of %j incorrect: %s', (comparatives, text) => {
    expect(result(numeric, { value: 4, comparatives }, text)).toEqual({
      correct: false,
      feedback: 'incorrect',
    });
  });

  it('keeps unit_required: a comparative is not a unit', () => {
    const key = { value: 4, units: ['cm'], unit_required: true, comparatives: ['longer'] };
    expect(result(numeric, key, '4 cm longer')).toEqual(RIGHT);
    expect(result(numeric, key, '4 longer')).toEqual({ correct: false, feedback: 'missing_unit' });
    const heavier = { value: 4, units: ['kg'], unit_required: true, comparatives: ['heavier'] };
    expect(result(numeric, heavier, '4 heavier')).toEqual({
      correct: false,
      feedback: 'missing_unit',
    });
  });

  it('keeps a compound unit the key lists (answers main accepted stay accepted)', () => {
    expect(result(numeric, more({ value: 4, units: ['more players'] }), '4 more players')).toEqual(
      RIGHT,
    );
    const longer = { value: 4, units: ['minutes longer'], comparatives: ['longer'] };
    expect(result(numeric, longer, '4 minutes longer')).toEqual(RIGHT);
  });
});

describe('a key without comparatives marks as before', () => {
  it.each(['4 more', '4 more players', '2 later', '4 fewer'])('%s stays wrong', (text) => {
    expect(result(numeric, { value: 4, units: ['players'] }, text).correct).toBe(false);
  });

  it('a key listing "more" as a unit keeps it', () => {
    expect(
      result(numeric, { value: 4, units: ['players', 'more', 'more players'] }, '4 more players'),
    ).toEqual(RIGHT);
  });

  it('exact keys never read a comparative', () => {
    expect(result(exact, { accepted: ['4'] }, '4 more').correct).toBe(false);
  });
});

describe('splitComparative', () => {
  it.each([
    ['4 more', { head: '4', word: 'more', tail: '' }],
    ['4 More players', { head: '4', word: 'more', tail: 'players' }],
    ['2.5 minutes longer', { head: '2.5 minutes', word: 'longer', tail: '' }],
    ['4 more 500', { head: '4', word: 'more', tail: '500' }],
    ['more 4', null],
    ['more 4 less', null],
    ['4 more more', null],
    ['4 faſter', null],
    ['4', null],
  ])('%s', (text, want) => expect(splitComparative(text)).toEqual(want));

  it('does not split input longer than the answer limit', () => {
    expect(splitComparative(`${'4 '.repeat(150)}more`)).toBeNull();
  });
});
