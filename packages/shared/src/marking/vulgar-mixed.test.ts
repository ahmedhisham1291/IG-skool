// A vulgar-fraction character after a whole number is a mixed number (W111): `1½` is `1 1/2`.
import { describe, expect, it } from 'vitest';
import { normaliseExact } from './exact.ts';
import { mark } from './mark.ts';
import { spellVulgarFractions, VULGAR_FRACTIONS } from './mixed.ts';
import { parseFraction } from './numbers.ts';
import type { ExactKey, NumericKey } from './schemas.ts';

const numeric = (key: NumericKey, text: string) =>
  mark({ type: 'numeric', marks: 1 }, key, { text });
const exact = (accepted: string[], text: string, extra: Partial<ExactKey> = {}) =>
  mark({ type: 'exact', marks: 1 }, { accepted, ...extra }, { text }).isCorrect;

describe('vulgar fractions after a whole number: exact answers', () => {
  it.each([
    [['1 1/2'], '1½'],
    [['1 1/2'], '1 ½'],
    [['1 1/2'], '1  ½'],
    [['2 1/3'], '2⅓'],
    [['-1 1/2'], '-1½'],
    [['-1 1/2'], '−1 ½'],
    [['x = 1 1/2'], 'x = 1½'],
    [['1 1/2, 2 1/3'], '1½, 2⅓'],
    [['3 1/2x'], '3½x'],
    [['1/2'], '½'],
    [['-1/2'], '−½'],
  ])('key %j: %s is right', (accepted, typed) => {
    expect(exact(accepted, typed)).toBe(true);
  });

  it.each([
    [['2/3'], '2⅓'],
    [['1/2'], '1½'],
    [['1/2'], '1 ½'],
    [['-2/3'], '-1⅔'],
    [['3/8'], '3⅛'],
    [['5/2'], '5½'],
    [['7/2x'], '3½x'],
  ])('key %j: %s is wrong (never whole × fraction)', (accepted, typed) => {
    expect(exact(accepted, typed, { form: 'simplest' })).toBe(false);
  });

  it('a unit after it is read as after 1 1/2', () => {
    expect(exact(['2 1/2'], '2½ cm', { units: ['cm'] })).toBe(true);
    expect(exact(['1/2'], '1½ cm', { units: ['cm'] })).toBe(false);
  });

  it('normalises like the spelt-out mixed number', () => {
    expect(normaliseExact('6½')).toBe(normaliseExact('6 1/2'));
    expect(normaliseExact('2½')).toBe(normaliseExact('2 1/2'));
    expect(normaliseExact('6½')).not.toBe(normaliseExact('6/2'));
    expect(normaliseExact('3½x')).toBe(normaliseExact('3 1/2x'));
  });
});

describe('vulgar fractions after a whole number: numeric answers', () => {
  const key = (value: number): NumericKey => ({ value, allow_fraction: true });

  it.each([
    ['2½', 2.5],
    ['2 ½', 2.5],
    ['-1½', -1.5],
    ['-1 ½', -1.5],
    ['−1¾', -1.75],
    ['0¼', 0.25],
    ['−½', -0.5],
    ['½', 0.5],
  ])('%s is %d', (typed, value) => {
    expect(numeric(key(value), typed).isCorrect).toBe(true);
  });

  it('1½ is not ½, and a unit may follow', () => {
    expect(numeric(key(0.5), '1½').isCorrect).toBe(false);
    expect(numeric({ ...key(2.5), units: ['cm'] }, '2½ cm').isCorrect).toBe(true);
  });

  it('without allow_fraction it is a fraction in the wrong form, as 2 1/2 is', () => {
    expect(numeric({ value: 2.5 }, '2½').feedback).toBe(numeric({ value: 2.5 }, '2 1/2').feedback);
  });
});

describe('every vulgar fraction the engine reads', () => {
  const all = Object.entries(VULGAR_FRACTIONS);

  it('covers the fifteen characters', () => {
    expect(all.map(([ch]) => ch).join('')).toBe('½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞');
  });

  it.each(all)('3%s is 3 %s, alone it is (%s)', (ch, frac) => {
    const [num, den] = frac.split('/').map(Number) as [number, number];
    expect(parseFraction(`3${ch}`)?.value).toBeCloseTo(3 + num / den, 12);
    expect(parseFraction(`-3 ${ch}`)?.value).toBeCloseTo(-(3 + num / den), 12);
    expect(parseFraction(ch)?.value).toBeCloseTo(num / den, 12);
    expect(spellVulgarFractions(`x${ch}`)).toBe(`x(${frac})`);
  });

  it('after decimals the character stays a factor, as before', () => {
    expect(spellVulgarFractions('2.5½')).toBe('2.5(1/2)');
    expect(spellVulgarFractions('12½')).toBe('12 1/2');
  });
});
