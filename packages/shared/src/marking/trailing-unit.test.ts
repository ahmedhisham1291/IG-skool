// W91: a unit after a closing bracket. Through `mark`, the entry point the Edge Functions use.
import { describe, expect, it } from 'vitest';

import { mark } from './mark.ts';
import { splitTrailingUnit } from './text.ts';

const exact = { type: 'exact', marks: 1 } as const;
const numeric = { type: 'numeric', marks: 1 } as const;

function exactResult(key: object, text: string) {
  const r = mark(exact, key, { text });
  return { correct: r.isCorrect, feedback: r.feedback };
}

function numericResult(key: object, text: string) {
  const r = mark(numeric, key, { text });
  return { correct: r.isCorrect, feedback: r.feedback };
}

const RIGHT = { correct: true, feedback: 'correct' };

describe('exact: a unit after a closing bracket', () => {
  const cm = { accepted: ['2(x+4)'], units: ['cm'] };

  it.each(['2(x+4) cm', '2(x+4)  cm', '2(x+4)cm', '2(x+4) CM', '2(x+4) \\text{cm}', '2(x+4)'])(
    'accepts %s',
    (text) => expect(exactResult(cm, text)).toEqual(RIGHT),
  );

  it('keeps the bracket in the normal form', () => {
    expect(mark(exact, cm, { text: '2(x+4) cm' }).normalised).toBe(
      mark(exact, { accepted: ['2(x+4)'] }, { text: '2(x+4)' }).normalised + ' cm',
    );
  });

  it.each([
    [{ accepted: ['3(p+1)'], units: ['pounds', 'LE'] }, '3(p+1) pounds'],
    [{ accepted: ['500-(6j+4f)'], units: ['LE', 'L.E.'] }, '500-(6j+4f) LE'],
    [{ accepted: ['500-(6j+4f)'], units: ['LE', 'L.E.'] }, '500-(6j+4f) L.E.'],
    [{ accepted: ['2(3(x+1)+2)'], units: ['cm'] }, '2(3(x+1)+2) cm'],
    [{ accepted: ['(x+1)^2'], units: ['cm^2'] }, '(x+1)^2 cm^2'],
    [{ accepted: ['(x+1)^2'], units: ['cm^2'] }, '(x+1)^2 cm²'],
    [{ accepted: ['4(a+b)'], units: ['cm^2'] }, '4(a+b) cm^2'],
    [{ accepted: ['4(a+b)'], units: ['cm^2'] }, '4(a+b) cm²'],
    [{ accepted: ['4(a+b)'], units: ['cm^2'] }, '4(a+b) \\text{cm}^{2}'],
    [{ accepted: ['4(a+b)'], units: ['m/s'] }, '4(a+b) m/s'],
    [{ accepted: ['5(t-2)'], units: ['m/s', 'm s^-1'] }, '5(t-2) m s^-1'],
    [{ accepted: ['2[x+4]'], units: ['cm'] }, '2[x+4] cm'],
    [{ accepted: ['\\frac{x}{2}'], units: ['cm'] }, '\\frac{x}{2} cm'],
    [{ accepted: ['25pi'], units: ['cm^2'] }, '25π cm^2'],
  ])('accepts %j with %s', (key, text) => expect(exactResult(key, text)).toEqual(RIGHT));

  it.each([
    ['2(x+4) mm', 'incorrect'],
    ['2(x+4) kg', 'incorrect'],
    ['2(x+4 cm', 'invalid'],
    ['2(x+5) cm', 'incorrect'],
  ])('refuses %s (%s)', (text, feedback) =>
    expect(exactResult(cm, text)).toEqual({ correct: false, feedback }),
  );

  it('refuses the unit alone', () => {
    expect(exactResult(cm, 'cm').correct).toBe(false);
    expect(exactResult(cm, ') cm').correct).toBe(false);
  });

  it('still needs the unit when unit_required', () => {
    expect(exactResult({ ...cm, unit_required: true }, '2(x+4)')).toEqual({
      correct: false,
      feedback: 'missing_unit',
    });
    expect(exactResult({ ...cm, unit_required: true }, '2(x+4) cm')).toEqual(RIGHT);
  });
});

describe('numeric: a unit after a closing bracket and other trailing characters', () => {
  it.each([
    [{ value: 12, units: ['cm'] }, '(12) cm'],
    [{ value: 12, units: ['cm'] }, '12 cm'],
    [{ value: 12, units: ['cm'] }, '12cm'],
    [{ value: 12, units: ['cm^2'] }, '12 cm²'],
    [{ value: 12, units: ['cm^2'] }, '12 cm^2'],
    [{ value: 40, units: ['%'] }, '40%'],
    [{ value: 40, units: ['%'] }, '40 %'],
    [{ value: 72, units: ['°'] }, '72°'],
    [{ value: 72, units: ['°'] }, '72 degrees'],
    [{ value: 12.5, units: ['$'] }, '$12.50'],
    [{ value: 12.5, units: ['£'] }, '£12.50'],
    [{ value: 12.5, units: ['£'] }, '12.50 £'],
    [{ value: 3, units: ['L.E.'] }, '3 L.E.'],
  ])('accepts %j with %s', (key, text) => expect(numericResult(key, text)).toEqual(RIGHT));

  it.each([
    [{ value: 12, units: ['cm'] }, '12 cm..'],
    [{ value: 12, units: ['cm'] }, '12 mm'],
    [{ value: 40, units: ['%'] }, '40%%'],
    [{ value: 12.5, units: ['$'] }, '12.50$5'],
  ])('refuses %j with %s', (key, text) => expect(numericResult(key, text).correct).toBe(false));

  it('takes no unit that would leave an unclosed bracket', () => {
    expect(splitTrailingUnit('2(x+4) cm', ['cm'])).toEqual({ rest: '2(x+4)', unit: 'cm' });
    expect(splitTrailingUnit('2[x+4] cm', ['cm'])).toEqual({ rest: '2[x+4]', unit: 'cm' });
    expect(splitTrailingUnit('2{x+4} cm', ['cm'])).toEqual({ rest: '2{x+4}', unit: 'cm' });
    expect(splitTrailingUnit('5 \\text{cm}^{2}', ['cm^2'])).toEqual({ rest: '5', unit: 'cm^2' });
    expect(splitTrailingUnit('2(x+4)', ['cm'])).toEqual({ rest: '2(x+4)', unit: null });
  });
});
