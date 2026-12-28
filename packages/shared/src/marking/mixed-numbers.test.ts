// Mixed numbers typed as a whole number, a space and a fraction (W98): `1 3/5` is 8/5, never 13/5.
import { describe, expect, it } from 'vitest';
import { normaliseExact } from './exact.ts';
import { mark } from './mark.ts';
import { isProperFraction } from './mixed.ts';
import { parseDecimal, parseFraction } from './numbers.ts';
import type { ExactKey, NumericKey } from './schemas.ts';

const numeric = (key: NumericKey, text: string) =>
  mark({ type: 'numeric', marks: 1 }, key, { text });
const exact = (key: ExactKey, text: string) => mark({ type: 'exact', marks: 1 }, key, { text });

describe('mixed numbers: reading', () => {
  it.each([
    ['1 3/5', 1.6],
    ['1  3/5', 1.6],
    ['1 3 / 5', 1.6],
    ['-1 3/5', -1.6],
    ['−1 3/5', -1.6],
    ['(1 3/5)', 1.6],
    ['-(1 3/5)', -1.6],
    ['$1 3/5$', 1.6],
    ['2 1/2', 2.5],
    ['0 3/5', 0.6],
    ['1\\frac{3}{5}', 1.6],
    ['1 \\frac{3}{5}', 1.6],
    ['-1\\dfrac{3}{5}', -1.6],
  ])('reads %s as a mixed number', (text, value) => {
    const parsed = parseFraction(text);
    expect(parsed?.value).toBeCloseTo(value, 12);
    expect(parsed?.isFraction).toBe(true);
  });

  it('keeps a plain fraction as it was: 13/5 is 13/5', () => {
    expect(parseFraction('13/5')?.value).toBe(2.6);
    expect(parseFraction('\\frac{13}{5}')?.value).toBe(2.6);
  });

  it('never reads 1 3/5 as 13/5 (the old reading)', () => {
    expect(parseFraction('1 3/5')?.value).not.toBe(2.6);
    expect(parseFraction('1 3/5')?.value).toBe(1.6);
  });

  it('refuses a whole number before an improper fraction rather than gluing the digits', () => {
    expect(parseFraction('1 7/5')).toBeNull();
    expect(parseFraction('12 34/5')).toBeNull();
    expect(parseFraction('1 0/5')).toBeNull();
    expect(parseFraction('2\\frac{7}{3}')).toBeNull();
  });

  it('keeps a thousands space where the digits group in threes', () => {
    expect(parseFraction('1 000/3')?.value).toBeCloseTo(1000 / 3, 12);
    expect(parseFraction('12 500/7')?.value).toBeCloseTo(12500 / 7, 12);
    expect(parseFraction('1 000 000/4')?.value).toBe(250000);
    expect(parseDecimal('1 000')?.value).toBe(1000);
    expect(parseDecimal('1 3/5')).toBeNull();
  });

  it('knows a proper fraction', () => {
    expect(isProperFraction('3', '5')).toBe(true);
    expect(isProperFraction('03', '5')).toBe(true);
    expect(isProperFraction('5', '5')).toBe(false);
    expect(isProperFraction('0', '5')).toBe(false);
    expect(isProperFraction('99', '100')).toBe(true);
    expect(isProperFraction('100', '99')).toBe(false);
  });
});

describe('mixed numbers: numeric marking', () => {
  const key = { value: 1.6, allow_fraction: true };

  it.each([
    ['1 3/5', true],
    ['1  3/5', true],
    ['1\\frac{3}{5}', true],
    ['8/5', true],
    ['1.6', true],
    ['13/5', false],
    ['1 7/5', false],
  ])('marks %s: %s', (text, correct) => {
    expect(numeric(key, text).isCorrect).toBe(correct);
  });

  it('applies a minus to the whole mixed number', () => {
    expect(numeric({ value: -1.6, allow_fraction: true }, '-1 3/5').isCorrect).toBe(true);
    expect(numeric({ value: -0.4, allow_fraction: true }, '-1 3/5').isCorrect).toBe(false);
  });

  it('no longer accepts 1 3/5 where 13/5 is the answer', () => {
    expect(numeric({ value: 2.6, allow_fraction: true }, '1 3/5').feedback).toBe('incorrect');
  });

  it('shows the mixed number back with its space', () => {
    expect(numeric(key, '1  3/5').normalised).toBe('1 3/5');
    expect(numeric({ ...key, units: ['cm'] }, '-1 3/5 cm').normalised).toBe('-1 3/5 cm');
    expect(numeric({ value: 1.6, form: 'decimal' }, '1 3/5')).toMatchObject({
      feedback: 'wrong_form',
      normalised: '1 3/5',
    });
  });

  it('calls an improper mixed form invalid, not a glued fraction', () => {
    expect(numeric(key, '1 7/5').feedback).toBe('invalid');
  });
});

describe('mixed numbers: exact marking', () => {
  it.each([
    ['1 3/5', ['1 3/5', '1  3/5', '1\\frac{3}{5}', '1 \\dfrac{3}{5}', '$1 3/5$', '(1 3/5)']],
    ['-1 3/5', ['-1 3/5', '−1 3/5', '-1\\frac{3}{5}', '-(1 3/5)']],
    ['x = 2 1/2', ['x=2 1/2', 'x = 2\\frac{1}{2}']],
  ])('%s matches its other forms', (accepted, answers) => {
    for (const text of answers) expect(exact({ accepted: [accepted] }, text).isCorrect).toBe(true);
  });

  it('keeps 1 3/5 and 13/5 apart, both ways (the old reading)', () => {
    expect(normaliseExact('1 3/5')).toBe('1 3/5');
    expect(normaliseExact('13/5')).toBe('13/5');
    expect(exact({ accepted: ['13/5'] }, '1 3/5').isCorrect).toBe(false);
    expect(exact({ accepted: ['1 3/5'] }, '13/5').isCorrect).toBe(false);
  });

  it('keeps 1\\frac{3}{5} apart from 3/5 (the old product reading)', () => {
    expect(exact({ accepted: ['3/5'] }, '1\\frac{3}{5}').isCorrect).toBe(false);
  });

  it('does not evaluate: 8/5 is another form, as 0.5 is for 1/2', () => {
    expect(exact({ accepted: ['1 3/5'] }, '8/5').isCorrect).toBe(false);
  });

  it('applies a minus to the whole mixed number', () => {
    expect(normaliseExact('-1 3/5')).not.toBe(normaliseExact('-1+3/5'));
    expect(normaliseExact('2 - 1 3/5')).toBe('-1 3/5+2');
  });

  it('keeps the old reading elsewhere', () => {
    expect(normaliseExact('2\\frac{\\pi}{3}')).toBe(normaliseExact('2π/3'));
    expect(normaliseExact('2\\frac{7}{3}')).toBe(normaliseExact('2*7/3'));
    expect(normaliseExact('1 000/3')).toBe('1000/3');
    expect(normaliseExact('1 000')).toBe('1000');
  });

  it('never glues a number to an improper fraction after it', () => {
    expect(exact({ accepted: ['17/5'] }, '1 7/5').isCorrect).toBe(false);
    expect(exact({ accepted: ['13/5^2'] }, '1 3/5^2').isCorrect).toBe(false);
  });

  it('is idempotent', () => {
    for (const text of ['1 3/5', '-1 3/5', '2 × 1 3/5', '(1 3/5)^2', 'x = -2 1/2', '1 7/5']) {
      const once = normaliseExact(text);
      expect(normaliseExact(once)).toBe(once);
    }
  });
});
