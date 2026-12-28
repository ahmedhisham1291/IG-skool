import { describe, expect, it } from 'vitest';
import { mark } from './mark.ts';
import { looksRounded, roundedKeyNeedsTolerance } from './numeric.ts';
import type { NumericKey } from './schemas.ts';

const question = { type: 'numeric', marks: 2, options: null } as const;
const run = (key: NumericKey, text: string) => mark(question, key, { text });

describe('numeric: plain values', () => {
  const key = { value: 0.4 };
  it.each([
    ['0.4', true],
    ['.4', true],
    ['0.40', true],
    [' 0.4 ', true],
    ['+0.4', true],
    ['$0.4$', true],
    ['4e-1', true],
    ['4 × 10^-1', true],
    ['4×10⁻¹', true],
    ['0.41', false],
    ['-0.4', false],
    ['4', false],
    ['0,4', false],
  ])('%s → %s', (text, correct) => {
    expect(run(key, text).isCorrect).toBe(correct);
  });

  it('treats a fraction as the wrong form where a decimal is asked, unless allowed', () => {
    expect(run({ ...key, form: 'decimal' }, '2/5')).toMatchObject({
      isCorrect: false,
      feedback: 'wrong_form',
    });
    expect(run({ ...key, allow_fraction: true }, '2/5').isCorrect).toBe(true);
    expect(run({ ...key, allow_fraction: true }, '\\frac{2}{5}').isCorrect).toBe(true);
    expect(run({ ...key, allow_fraction: true }, '3/5').isCorrect).toBe(false);
  });

  it('normalises the answer it stores', () => {
    expect(run(key, '.4').normalised).toBe('0.4');
    expect(run({ value: 1200 }, '1,200').normalised).toBe('1200');
    expect(run({ value: -0.5 }, '−.5').normalised).toBe('-0.5');
  });
});

describe('numeric: number formats', () => {
  it.each([
    [1200, '1,200'],
    [1200, '1 200'],
    [1200, '1.2e3'],
    [1200, '1.2E+3'],
    [1200, '1.2 x 10^3'],
    [1200, '1.2*10^{3}'],
    [1200, '1.2 \\times 10^{3}'],
    [1200, '1.2·10³'],
    [0.0035, '3.5 × 10^-3'],
    [-7, '−7'],
    [-7, '– 7'],
    [1234567.5, '1,234,567.5'],
    [0, '0'],
    [0, '-0'],
  ])('%d is %s', (value, text) => {
    expect(run({ value }, text).isCorrect).toBe(true);
  });

  it.each(['', '   ', 'abc', '1.2.3', '1,20', '--4', '4-', '.', 'e3', '1e400'])(
    'cannot read %j',
    (text) => {
      expect(run({ value: 4 }, text).isCorrect).toBe(false);
    },
  );

  it('says no_answer for an empty answer', () => {
    expect(run({ value: 4 }, '  ').feedback).toBe('no_answer');
    expect(mark(question, { value: 4 }, null).feedback).toBe('no_answer');
  });
});

describe('numeric: tolerance', () => {
  it.each([
    [{ abs: 0.01 }, '3.14', true],
    [{ abs: 0.01 }, '3.15', true],
    [{ abs: 0.01 }, '3.132', true],
    [{ abs: 0.01 }, '3.16', false],
    [{ rel: 0.01 }, '3.12', true],
    [{ rel: 0.01 }, '3.17', true],
    [{ rel: 0.01 }, '3.1', false],
    [{ rel: 0 }, '3.1416', false],
  ])('%j accepts %s: %s', (tolerance, text, correct) => {
    expect(run({ value: 3.14159, tolerance }, text).isCorrect).toBe(correct);
  });

  it('absorbs floating point noise without a tolerance', () => {
    expect(run({ value: 0.1 + 0.2 }, '0.3').isCorrect).toBe(true);
  });
});

describe('numeric: significant figures', () => {
  const key = { value: 12.56637, sig_figs: 3 };
  it.each([
    ['12.6', 'correct'],
    ['12.57', 'precision'],
    ['13', 'precision'],
    ['12.566', 'precision'],
    ['12.5', 'incorrect'],
    ['12.60', 'precision'],
    ['1.26e1', 'correct'],
  ])('%s → %s', (text, feedback) => {
    expect(run(key, text).feedback).toBe(feedback);
  });

  it.each([
    [1234, 2, '1200', 'correct'],
    [1234, 3, '1230', 'correct'],
    [1234, 3, '1200', 'precision'],
    [1250, 2, '1300', 'correct'],
    [0.0004567, 2, '0.00046', 'correct'],
    [0.0004567, 2, '0.000460', 'precision'],
    [99.96, 3, '100', 'correct'],
    [99.96, 3, '100.0', 'precision'],
    [-2.345, 3, '-2.35', 'correct'],
    [-2.345, 2, '-2.3', 'correct'],
    [1000, 1, '1000', 'correct'],
  ])('%d to %d s.f. as %s → %s', (value, sigFigs, text, feedback) => {
    expect(run({ value, sig_figs: sigFigs }, text).feedback).toBe(feedback);
  });
});

describe('numeric: decimal places', () => {
  it.each([
    [0.4, 2, '0.40', 'correct'],
    [0.4, 2, '0.4', 'precision'],
    [1.005, 2, '1.01', 'correct'],
    [2.675, 2, '2.68', 'correct'],
    [-1.25, 1, '-1.3', 'correct'],
    [3.14159, 3, '3.142', 'correct'],
    [3.14159, 3, '3.14', 'precision'],
    [3.14159, 3, '3.141', 'incorrect'],
    [7.6, 0, '8', 'correct'],
    [7.6, 0, '8.0', 'precision'],
  ])('%d to %d d.p. as %s → %s', (value, places, text, feedback) => {
    expect(run({ value, decimal_places: places }, text).feedback).toBe(feedback);
  });
});

describe('numeric: units', () => {
  const area = { value: 84, units: ['cm^2'] };
  it.each([
    ['84 cm^2', 'correct'],
    ['84cm²', 'correct'],
    ['84 cm2', 'correct'],
    ['84 CM²', 'correct'],
    ['84 \\text{cm}^2', 'correct'],
    ['84', 'correct'],
    ['84 m^2', 'wrong_unit'],
    ['84 kg', 'wrong_unit'],
    ['85 cm^2', 'incorrect'],
  ])('%s → %s', (text, feedback) => {
    expect(run(area, text).feedback).toBe(feedback);
  });

  it('can require the unit', () => {
    const key = { ...area, unit_required: true };
    expect(run(key, '84').feedback).toBe('missing_unit');
    expect(run(key, '84 cm²').isCorrect).toBe(true);
    expect(run(key, '84 cm²').normalised).toBe('84 cm^2');
  });

  it('accepts units in front, such as currency', () => {
    const key = { value: 12.5, units: ['$', '£'] };
    expect(run(key, '$12.50').isCorrect).toBe(true);
    expect(run(key, '£12.5').isCorrect).toBe(true);
    expect(run(key, '12.5').isCorrect).toBe(true);
  });

  it('accepts percent and degrees', () => {
    expect(run({ value: 35, units: ['%'] }, '35%').isCorrect).toBe(true);
    expect(run({ value: 40, units: ['°'] }, '40°').isCorrect).toBe(true);
    expect(run({ value: 40, units: ['°'] }, '40 degrees').isCorrect).toBe(true);
  });

  it('flags a unit when the key has none', () => {
    expect(run({ value: 84 }, '84 cm').feedback).toBe('wrong_unit');
  });
});

describe('numeric: fractions with a precision or a rounded key (W35)', () => {
  it('answers precision, not incorrect, for the exact fraction when a precision is asked', () => {
    const third = 1 / 3;
    for (const key of [
      { value: third, decimal_places: 3, allow_fraction: true },
      { value: third, sig_figs: 3, allow_fraction: true },
      { value: 0.333333, decimal_places: 3, allow_fraction: true },
    ]) {
      expect(run(key, '1/3').feedback).toBe('precision');
      expect(run(key, '1/3').isCorrect).toBe(false);
      expect(run(key, '0.333').isCorrect).toBe(true);
      expect(run(key, '2/3').feedback).toBe('incorrect');
    }
  });

  it('accepts the fraction for a rounded key once it has a tolerance', () => {
    const key = { value: 0.333333, allow_fraction: true };
    expect(run(key, '1/3').isCorrect).toBe(false);
    expect(run({ ...key, tolerance: { abs: 0.000001 } }, '1/3').isCorrect).toBe(true);
  });

  it.each([
    [0.333333, true],
    [0.333, true],
    [0.142857, true],
    [2.667, true],
    [-0.667, true],
    [0.125, false],
    [0.375, false],
    [0.4, false],
    [0.33, false],
    [3.142, false],
    [12, false],
  ])('looksRounded(%s) → %s', (value, rounded) => {
    expect(looksRounded(value)).toBe(rounded);
  });

  it('needs a tolerance only with fractions allowed and no precision or tolerance', () => {
    const key = { value: 0.333333, allow_fraction: true };
    expect(roundedKeyNeedsTolerance(key)).toBe(true);
    expect(roundedKeyNeedsTolerance({ ...key, allow_fraction: false })).toBe(false);
    expect(roundedKeyNeedsTolerance({ ...key, tolerance: { rel: 0.001 } })).toBe(false);
    expect(roundedKeyNeedsTolerance({ ...key, decimal_places: 3 })).toBe(false);
  });
});

describe('numeric: Arabic digits and separators', () => {
  it.each([
    [{ value: 5 }, '٥', true],
    [{ value: 5 }, '۵', true],
    [{ value: 1000 }, '1٬000', true],
    [{ value: 1000 }, '١٬٠٠٠', true],
    [{ value: 2.5 }, '٢٫٥', true],
    [{ value: 2.5 }, '2٫5', true],
    [{ value: 12.5, units: ['cm'] }, '١٢٫٥ cm', true],
    [{ value: 5 }, '٦', false],
    [{ value: 5 }, '۶', false],
    [{ value: 2.5 }, '٢٬٥', false],
    [{ value: 1000 }, '1٬00', false],
    [{ value: 25 }, '٢٫٥', false],
  ])('%j: %s → %s', (key, text, correct) => {
    expect(run(key, text).isCorrect).toBe(correct);
  });

  it('gives the usual feedback', () => {
    expect(run({ value: 5 }, '٦').feedback).toBe('incorrect');
    expect(run({ value: 1000 }, '1٬000').normalised).toBe('1000');
    expect(run({ value: 5, units: ['cm'] }, '٥ kg').feedback).toBe('wrong_unit');
    expect(run({ value: 3.14159, decimal_places: 2 }, '٣٫١٤١٥٩').feedback).toBe('precision');
    expect(run({ value: 3.14159, decimal_places: 2 }, '٣٫١٤').feedback).toBe('correct');
  });
});

describe('numeric: a trailing point and a bracketed number', () => {
  it.each([
    [{ value: 5 }, '5.', true],
    [{ value: -5 }, '-5.', true],
    [{ value: 5 }, '(5)', true],
    [{ value: -5 }, '(-5)', true],
    [{ value: -5 }, '( -5 )', true],
    [{ value: -5 }, '(−5)', true],
    [{ value: 0.5 }, '(.5)', true],
    [{ value: 5, decimal_places: 0 }, '5.', true],
    [{ value: 50, sig_figs: 2 }, '50.', true],
    [{ value: 5 }, '(-5)', false],
    [{ value: -5 }, '(5)', false],
    [{ value: 5 }, '6.', false],
    [{ value: 5 }, '((5))', false],
    [{ value: 5 }, '(5', false],
    [{ value: 5 }, '5)', false],
    [{ value: 5 }, '5..', false],
    [{ value: 5 }, '.', false],
    [{ value: 5 }, '()', false],
    [{ value: 5 }, '(2)(5)', false],
    [{ value: 5, decimal_places: 1 }, '5.', false],
    [{ value: 50, sig_figs: 1 }, '50.', false],
  ])('%j: %s → %s', (key, text, correct) => {
    expect(run(key, text).isCorrect).toBe(correct);
  });

  it('reads a trailing point as making the zeros before it significant', () => {
    expect(run({ value: 50, sig_figs: 1 }, '50.').feedback).toBe('precision');
    expect(run({ value: 5, decimal_places: 1 }, '5.').feedback).toBe('precision');
  });
});
