// Right answers in forms a phone types: a full stop after a unit's power or a fraction, a currency
// before the number in any case, and the Arabic percent sign.
import { describe, expect, it } from 'vitest';

import { mark } from './mark.ts';
import type { NumericKey } from './schemas.ts';
import { splitLeadingUnit, splitTrailingUnit } from './text.ts';

const numeric = { type: 'numeric', marks: 1 } as const;
const feedback = (key: NumericKey, text: string) => mark(numeric, key, { text }).feedback;

const VOLUME: NumericKey = { value: 420, units: ['cm^3'] };
const POUNDS: NumericKey = { value: 50, units: ['LE', 'EGP', 'pounds'] };
const PERCENT: NumericKey = { value: 50, units: ['%'] };

describe('a full stop that ends the answer', () => {
  it.each([
    '420 cm^3.',
    '420 cm3.',
    '420cm3.',
    '420 cm³.',
    '420 cm^3 .',
    '٤٢٠ cm3.',
    'V = 420 cm3.',
  ])('is not part of a unit with a power: %s', (text) =>
    expect(feedback(VOLUME, text)).toBe('correct'),
  );

  it('is not part of a unit with a negative power', () =>
    expect(feedback({ value: 5, units: ['m s^-1'] }, '5 m s^-1.')).toBe('correct'));

  it('stays out of the normal form', () =>
    expect(mark(numeric, VOLUME, { text: '420 cm3.' }).normalised).toBe('420 cm^3'));

  it.each([
    ['420 cm^2.', 'wrong_unit'],
    ['420 m3.', 'wrong_unit'],
    ['420 cm3..', 'wrong_unit'],
    ['421 cm3.', 'incorrect'],
  ])('leaves %s as %s', (text, verdict) => expect(feedback(VOLUME, text)).toBe(verdict));

  it.each(['3/4.', '3 / 4.', '3/4 .', '3÷4.', '٣/٤.', '(3/4).', 'x = 3/4.'])(
    'is not part of a fraction: %s',
    (text) => expect(feedback({ value: 0.75, allow_fraction: true }, text)).toBe('correct'),
  );

  it('is not part of a mixed number', () =>
    expect(feedback({ value: 1.75, allow_fraction: true }, '1 3/4.')).toBe('correct'));

  it.each([
    [{ value: 0.75, allow_fraction: true }, '3/5.', 'incorrect'],
    [{ value: 0.75, allow_fraction: true }, '3/4..', 'invalid'],
    [{ value: 0.75, decimal_places: 2, allow_fraction: true }, '3/4.', 'precision'],
  ] as const)('leaves %j with %s as %s', (key, text, verdict) =>
    expect(feedback(key, text)).toBe(verdict),
  );

  it.each([
    [{ value: 50, sig_figs: 2 }, '50.', 'correct'],
    [{ value: 50, sig_figs: 1 }, '50.', 'precision'],
    [{ value: 50, sig_figs: 1, units: ['LE'] }, 'LE50.', 'precision'],
    [{ value: 50, sig_figs: 1, units: ['LE'] }, 'le 50.', 'precision'],
    [{ value: 50, sig_figs: 1, units: ['cm^2'] }, '50.', 'precision'],
  ] as const)('is a decimal point after a whole number: %j with %s is %s', (key, text, verdict) =>
    expect(feedback(key, text)).toBe(verdict),
  );
});

describe('a unit before the number', () => {
  it.each(['LE 50', 'le 50', 'Le 50', 'le50', 'egp 50', 'Egp 50', 'L.E. 50', 'L.E.50', 'l.e 50'])(
    'is read in any case: %s',
    (text) => expect(feedback(POUNDS, text)).toBe('correct'),
  );

  it.each(['pounds 50', 'pound 50', 'Egyptian pounds 50'])('is read as a word: %s', (text) =>
    expect(feedback(POUNDS, text)).toBe('correct'),
  );

  it('is the longest unit, whatever the order of the key', () =>
    expect(feedback({ value: 50, units: ['pound', 'pounds'] }, 'pounds 50')).toBe('correct'));

  it.each(['le 51', 'usd 50', '€50', 'lego 50', 'le', 'le le 50', '(le 50'])('refuses %s', (text) =>
    expect(mark(numeric, POUNDS, { text }).isCorrect).toBe(false),
  );

  it('never cuts a word, nor a digit or the point unless the key spells the unit so', () => {
    expect(splitLeadingUnit('mm 50', ['m']).unit).toBeNull();
    expect(splitLeadingUnit('m250', ['m^2']).unit).toBeNull();
    expect(splitLeadingUnit('m2.5', ['m^2']).unit).toBeNull();
    expect(splitLeadingUnit('\\frac{1}{2}', ['°F']).unit).toBeNull();
    expect(splitLeadingUnit('m^250', ['m^2'])).toEqual({ rest: '50', unit: 'm^2' });
    expect(splitLeadingUnit('LE.50', ['LE'])).toEqual({ rest: '.50', unit: 'egp' });
    expect(splitLeadingUnit('$.50', ['$'])).toEqual({ rest: '.50', unit: '$' });
  });
});

describe('the signs of an Arabic keyboard', () => {
  it.each(['50%', '٥٠%', '٥٠٪', '50٪', '٥٠ ٪', '٥٠٪.', '٪٥٠'])('reads %s as 50%%', (text) =>
    expect(feedback(PERCENT, text)).toBe('correct'),
  );

  it.each([
    [{ value: 12.5 }, '١٢٫٥'],
    [{ value: 1200 }, '١٬٢٠٠'],
    [{ value: 12.5, units: ['%'] }, '١٢٫٥٪'],
  ])('reads the decimal and thousands signs: %j with %s', (key, text) =>
    expect(feedback(key, text)).toBe('correct'),
  );

  it('still refuses another percentage and a percentage where none is asked', () => {
    expect(feedback(PERCENT, '٥١٪')).toBe('incorrect');
    expect(feedback({ value: 50 }, '٥٠٪')).toBe('wrong_unit');
  });

  it('reads it in an exact answer too', () =>
    expect(
      mark({ type: 'exact', marks: 1 }, { accepted: ['50'], units: ['%'] }, { text: '٥٠٪' })
        .isCorrect,
    ).toBe(true));
});

describe('splitTrailingUnit', () => {
  it('keeps the stop of a unit that has one and drops one more only after a unit', () => {
    expect(splitTrailingUnit('3 L.E.', ['LE'])).toEqual({ rest: '3', unit: 'egp' });
    expect(splitTrailingUnit('420 cm3.', ['cm^3'])).toEqual({ rest: '420', unit: 'cm^3' });
    expect(splitTrailingUnit('50.', ['cm^3'])).toEqual({ rest: '50.', unit: null });
    expect(splitTrailingUnit('420 cm3..', ['cm^3']).unit).toBeNull();
  });
});
