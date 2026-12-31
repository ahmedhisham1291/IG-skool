import { describe, expect, it } from 'vitest';
import { correctAnswerText } from './correct-answer.ts';

describe('correctAnswerText', () => {
  it.each([
    [{ value: 12, units: ['cm²', 'cm^2'] }, '12 cm²'],
    [{ value: 45, units: ['%'] }, '45%'],
    [{ value: 3, units: ['$', 'dollars'] }, '$3'],
    [{ value: 14.137166941154069, decimal_places: 1, units: ['cm²'] }, '14.1 cm²'],
    [{ value: 0.12, form: 'fraction', allow_fraction: true }, '3/25'],
    [
      { value: 2 / 15, form: 'fraction', allow_fraction: true, tolerance: { abs: 0.00001 } },
      '2/15',
    ],
    [{ value: 0.65, allow_fraction: true }, '0.65'],
    [{ value: 45, kind: 'bearing' }, '045'],
    [{ value: -3 }, '-3'],
    [{ value: 48300, sig_figs: 3 }, '48300'],
  ])('writes the number key %j as %s', (key, text) => {
    expect(correctAnswerText('numeric', key)).toBe(text);
  });

  it('takes the first accepted answer of an exact key', () => {
    expect(correctAnswerText('exact', { accepted: ['4h+5', '5+4h'] })).toBe('4h+5');
  });

  it('says nothing for multiple choice or a key it cannot read', () => {
    expect(correctAnswerText('mcq', { correct: 'b' })).toBeNull();
    expect(correctAnswerText('numeric', { accepted: ['1'] })).toBeNull();
  });
});
