// A sum may group the digits of its numbers with spaces, as a number alone may (docs/adr/0145,
// addendum): the lessons write 1 240, and a pupil copies it into `1 240 × 3`.
import { describe, expect, it } from 'vitest';

import { mark } from './mark.ts';
import { joinThousands } from './numbers.ts';
import type { ExactKey, NumericKey } from './schemas.ts';

const numeric = (key: NumericKey, text: string, stem_md?: string) =>
  mark({ type: 'numeric', marks: 1, stem_md }, key, { text }).feedback;
const exact = (accepted: string[], text: string, more: Partial<ExactKey> = {}) =>
  mark({ type: 'exact', marks: 1 }, { accepted, ...more }, { text }).feedback;

describe('spaced thousands in a sum', () => {
  it.each([
    [3720, '1 240 × 3'],
    [3720, '1 240x3'],
    [3720, '3 x 1 240'],
    [3720, '3 × 1\u2009240'],
    [3720, '3 × 1\u202f240'],
    [3720, '3 × 1\u00a0240'],
    [3720, '3 × 1\\,240'],
    [3720, '(1 240) × 3'],
    [3720, '1 000 × 3 + 240 × 3'],
    [3720, '١ ٢٤٠ × ٣'],
    [1200, '2 400 ÷ 2'],
    [1200, '2 400/2'],
    [1200, '2 400 / 2'],
    [1200, '12 000 ÷ 10'],
    [1200, '1 200 000 ÷ 1 000'],
    [1200, '1 000 + 200'],
    [1200, '1 300 - 100'],
    [120, '1 200 ÷ (4 + 6)'],
    [0.8, '1 200 ÷ 1 500'],
    [2480.5, '1 240.25 × 2'],
    [70, '√4 900'],
  ])('%d is %s', (value, text) => expect(numeric({ value }, text)).toBe('correct'));

  it('goes with a unit', () => {
    expect(numeric({ value: 4000, units: ['kg'] }, '4 x 1 000 kg')).toBe('correct');
    expect(numeric({ value: 4000, units: ['kg'] }, '4 x 1 000 000 g')).toBe('correct');
    expect(numeric({ value: 4000, units: ['kg'] }, '4 x 1 000 g')).toBe('wrong_unit');
  });

  it.each([
    [1.5, '1 100/200'],
    [2.5, '2 400/800'],
    [2.5, '2 400 / 800'],
    [3, '2 × 1 100/200'],
  ])('%d is the mixed number %s', (value, text) => {
    expect(numeric({ value, allow_fraction: true }, text)).toBe('correct');
  });

  it.each([
    [5.5, '1 100/200'],
    [3, '2 400/800'],
    [3, '2 400/(800)'],
    [11, '2 × 1 100/200'],
    [3721, '1 240 × 3'],
    [372, '1 240 × 3'],
    [3720, '12 40 × 3'],
    [3720, '1 24 0 × 3'],
    [3720, '12 4 0 × 3'],
    [3720, '1 2 40 × 3'],
    [37200, '1 240 0 × 3'],
    [30300, '10 100 200 × 3'],
    [1.0251, '0.5 125 × 2'],
    [1025, '5.5 125 × 2'],
    [10, '5.5 125 × 0 + 10'],
    [2480, '1 240 2'],
    [0, '10^-2 100'],
    [0, '2 400 × 0 100 5'],
  ])('%d is not %s', (value, text) => {
    expect(numeric({ value }, text)).not.toBe('correct');
    expect(numeric({ value, allow_fraction: true }, text)).not.toBe('correct');
  });

  it('is still a sum where the question asks for the number', () => {
    expect(numeric({ value: 3720, form: 'number' }, '1 240 × 3')).toBe('wrong_form');
    const stem = 'Work out $1\\,240 \\times 3$.';
    expect(numeric({ value: 3720 }, '1 240 × 3', stem)).toBe('wrong_form');
    expect(numeric({ value: 3720 }, '1240 × 3', stem)).toBe('wrong_form');
    expect(numeric({ value: 3720 }, '3 720', stem)).toBe('correct');
    expect(numeric({ value: 3720 }, '1 240 × 3', 'Work out 1 240 × 3.')).toBe('wrong_form');
  });

  it('is read in an exact answer, and never where a comma lists', () => {
    expect(exact(['1240x'], '1 240x')).toBe('correct');
    expect(exact(['3720π'], '3 × 1 240π')).toBe('correct');
    expect(exact(['3720π'], '3 × 1 24π')).not.toBe('correct');
    expect(exact(['1, 240'], '1 240')).not.toBe('correct');
    expect(exact(['1/2, 480/2'], '1/2 480/2')).not.toBe('correct');
    expect(exact(['(1, 240)'], '(1 240/1)')).not.toBe('correct');
  });

  it.each([
    ['1 240 + 1,240', '1240 + 1240'],
    ['1 000 000/3', '1000000/3'],
    ['1 100/200', '1 100/200'],
    ['1 100/200 000', '1100/200000'],
    ['5 1 240', '5 1 240'],
    ['2^3 100', '2^3 100'],
    ['1 240 3/4', '1 240 3/4'],
    ['0.5 100', '0.5 100'],
    ['1234 567', '1234 567'],
  ])('joins %s as %s', (text, joined) => expect(joinThousands(text)).toBe(joined));
});
