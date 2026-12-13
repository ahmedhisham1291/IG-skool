import { describe, expect, it } from 'vitest';
import { normaliseExact } from './exact.ts';
import { mark } from './mark.ts';
import type { ExactKey } from './schemas.ts';

const question = { type: 'exact', marks: 1 } as const;
const run = (key: ExactKey, text: string) => mark(question, key, { text });

describe('exact: x typed as a times sign between numeric factors', () => {
  const key = { accepted: ['2^2*3*5'] };

  it.each(['2^2x3x5', '2^2X3X5', '2^2 x 3 x 5', '2²x3x5', '(2^2)x3x5', '(2^2)x(3)x(5)'])(
    'accepts %s for 2²×3×5',
    (text) => {
      expect(run(key, text).isCorrect).toBe(true);
    },
  );

  it.each(['2^2*3*5*x*x', '2^2*3*5x', 'x2^2*3*5', '2^2x3x5x', '2^2xx3x5'])(
    'refuses %s for 2²×3×5',
    (text) => {
      expect(run(key, text).isCorrect).toBe(false);
    },
  );

  it.each([
    ['2 x 3', '2*3'],
    ['(2)x(5)', '2*5'],
    ['2^3x5^3', '2^3*5^3'],
    ['2.5x4', '2.5*4'],
    ['2x3y', '2*3*y'],
    ['(3^2)x(11)', '11*3^2'],
    ['2x(5)', '2*5'],
  ])('reads %s as %s', (input, expected) => {
    expect(normaliseExact(input)).toBe(expected);
  });

  it.each([
    ['2x', '2*x'],
    ['x^2', 'x^2'],
    ['3x+1', '1+3*x'],
    ['3x^5', '3*x^5'],
    ['2x(x+1)', '2*(1+x)*x'],
    ['(x+1)x(x-1)', '(-1+x)*(1+x)*x'],
    ['(a)x(2)', '2*a*x'],
    ['x3', '3*x'],
    ['x = 2x3', 'x=2*3'],
  ])('keeps x a variable where it is not between numbers: %s', (input, expected) => {
    expect(normaliseExact(input)).toBe(expected);
  });

  it('keeps a variable x in algebra keys', () => {
    expect(run({ accepted: ['3x^5'] }, '3x^5').isCorrect).toBe(true);
    expect(run({ accepted: ['3x^5'] }, '3*5').isCorrect).toBe(false);
    expect(run({ accepted: ['2x(x+1)'] }, '2(x+1)').isCorrect).toBe(false);
  });
});

describe('exact: plus or minus', () => {
  const key = { accepted: ['±8'] };

  it.each(['±8', '+-8', '+/-8', '+ - 8', '+ / - 8', '\\pm 8', '$\\pm8$', '+−8'])(
    'accepts %s for ±8',
    (text) => {
      expect(run(key, text).isCorrect).toBe(true);
      expect(run(key, text).normalised).toBe('±8');
    },
  );

  it.each(['-8', '8', '+8', '--8', '±-8'])('refuses %s for ±8', (text) => {
    expect(run(key, text).isCorrect).toBe(false);
  });

  it('never reads +- as a plain negative', () => {
    expect(normaliseExact('+-8')).not.toBe(normaliseExact('-8'));
    expect(run({ accepted: ['-8'] }, '+-8').isCorrect).toBe(false);
  });

  it('works inside equations and as a binary sign', () => {
    expect(run({ accepted: ['x = ±9'] }, 'x=+-9').isCorrect).toBe(true);
    expect(run({ accepted: ['x = ±9'] }, 'x = +/-9').isCorrect).toBe(true);
    expect(run({ accepted: ['x = ±9'] }, 'x = -9').isCorrect).toBe(false);
    expect(normaliseExact('3 +/- 2')).toBe('3±2');
    expect(normaliseExact('3 + -2')).toBe(normaliseExact('3-2'));
    expect(normaliseExact('3+-2')).toBe(normaliseExact('3-2'));
    expect(normaliseExact('2(±3)')).toBe('2*(±3)');
  });
});
