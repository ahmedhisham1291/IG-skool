// The standing review of 15 December (M-1 to M-4): right answers in forms that phones type.
// Through `mark`, the entry point the Edge Functions use.
import { describe, expect, it } from 'vitest';

import { mark } from './mark.ts';

const exact = { type: 'exact', marks: 1 } as const;
const numeric = { type: 'numeric', marks: 1 } as const;

function exactRight(key: object, text: string): boolean {
  return mark(exact, key, { text }).isCorrect;
}

function numericResult(key: object, text: string) {
  const r = mark(numeric, key, { text });
  return { correct: r.isCorrect, feedback: r.feedback };
}

describe('M-1: answers that are not read as maths are cleaned like the rest', () => {
  it.each([
    [['(1,5)'], '(١,٥)'],
    [['(1,5)'], '(۱,۵)'],
    [['x>-4'], 'x>-٤'],
    [['x>-4'], 'x>–4'],
    [['x>-4'], 'x>−4'],
    [['2, 3, 5, 7'], '2، 3، 5، 7'],
    [['2, 3, 5, 7'], '2،3،5،7'],
    [['2, 3, 5, 7'], '2، 3، 5 and 7'],
    [['(2 1/2, 3)'], '(2½, 3)'],
    [['(1,5)'], '(1، 5)'],
  ])('%j accepts %s', (accepted, text) => expect(exactRight({ accepted }, text)).toBe(true));

  it.each([
    [['(1,5)'], '(5,1)'],
    [['(1,5)'], '(٥,١)'],
    [['(1,5)'], '(1.5)'],
    [['(1,5)'], '(15)'],
    [['x>-4'], 'x<-٤'],
    [['x>-4'], 'x>4'],
    [['x>-4'], 'x>-٥'],
    [['2, 3, 5, 7'], '2، 3، 7، 5'],
    [['2, 3, 5, 7'], '2، 3، 5'],
    [['2, 3, 5, 7'], '2، 3، 5 or 7'],
    [['(2 1/2, 3)'], '(1/2, 3)'],
    [['(2 1/2, 3)'], '(21/2, 3)'],
  ])('%j refuses %s', (accepted, text) => expect(exactRight({ accepted }, text)).toBe(false));
});

describe('M-1: a key written with the Arabic comma', () => {
  it('is a plain list that reads and', () => {
    expect(exactRight({ accepted: ['2، 3، 5، 7'] }, '2, 3, 5 and 7')).toBe(true);
    expect(exactRight({ accepted: ['2، 3، 5، 7'] }, '2, 3, 5 or 7')).toBe(false);
  });
  it('reads 1،234 in a numeric answer as 1,234 is read', () => {
    expect(mark(numeric, { value: 1234 }, { text: '1،234' }).isCorrect).toBe(true);
  });
});

describe('M-2: a name on one item of a ± pair names both', () => {
  const key = { accepted: ['x = ±13', '13 or -13'] };

  it.each(['x = 13 or -13', 'x = 13, -13', 'x = -13 or 13', 'x = 13، -13', 'x = 13 or x = -13'])(
    'x = ±13 accepts %s',
    (text) => expect(exactRight(key, text)).toBe(true),
  );
  it('x = ±8 accepts x = 8 or -8', () => {
    expect(exactRight({ accepted: ['x = ±8'] }, 'x = 8 or -8')).toBe(true);
  });
  it.each([
    'x = 13 or y = -13',
    'x = 13 or 13',
    'x = 13 or -12',
    'x = 13 or -13 or 0',
    'y = 13 or -13',
  ])('x = ±13 refuses %s', (text) =>
    expect(exactRight({ accepted: ['x = ±13'] }, text)).toBe(false),
  );
  it('a bare ± key reads one name before the pair (0139), not a name on each value', () => {
    expect(exactRight({ accepted: ['±13'] }, 'x = 13 or -13')).toBe(true);
    expect(exactRight({ accepted: ['±13'] }, 'x = 13 or x = -13')).toBe(false);
  });
});

describe('M-3: a full stop at the end', () => {
  it.each([
    [{ value: 37.7, decimal_places: 1, units: ['cm'] }, '37.7.'],
    [{ value: 37.7, decimal_places: 1, units: ['cm'] }, '37.7 cm.'],
    [{ value: 12, units: ['cm'] }, '12 cm.'],
    [{ value: 12, units: ['cm^2'] }, '12 cm².'],
    [{ value: 40, units: ['%'] }, '40%.'],
    [{ value: 72, units: ['°'] }, '72°.'],
    [{ value: 3, units: ['L.E.'] }, '3 L.E.'],
    [{ value: 0.45 }, '0.45.'],
    [{ value: 4 }, 'x = 4.0.'],
  ])('numeric %j accepts %s', (key, text) =>
    expect(numericResult(key, text)).toEqual({ correct: true, feedback: 'correct' }),
  );

  it('keeps what a trailing point says about significant figures', () => {
    expect(numericResult({ value: 5, sig_figs: 1 }, '5.').correct).toBe(true);
    expect(numericResult({ value: 50, sig_figs: 2 }, '50.').correct).toBe(true);
    expect(numericResult({ value: 50, sig_figs: 1 }, '50.').feedback).toBe('precision');
    expect(numericResult({ value: 5, decimal_places: 1 }, '5.').feedback).toBe('precision');
    expect(numericResult({ value: 5, decimal_places: 1 }, '5.0.').correct).toBe(true);
  });

  // A point after the last whole number of the text is a decimal point in any digits, after a
  // unit or a label, after a thousands separator and after a power: the verdict of main stays.
  it.each([
    [{ value: 50, sig_figs: 1 }, '٥٠.', 'precision'],
    [{ value: 50, sig_figs: 1 }, '۵۰.', 'precision'],
    [{ value: 50, sig_figs: 1 }, 'x = ٥٠.', 'precision'],
    [{ value: 50, sig_figs: 1 }, '٥٠ .', 'invalid'],
    [{ value: 5000, sig_figs: 1 }, '٥٬٠٠٠.', 'precision'],
    [{ value: 500, sig_figs: 1 }, '٥٠٠.', 'precision'],
    [{ value: 500, sig_figs: 2 }, '٥٠٠.', 'precision'],
    [{ value: -50, sig_figs: 1 }, '−٥٠.', 'precision'],
    [{ value: 50, units: ['L.E'], sig_figs: 1 }, 'L.E 50.', 'precision'],
    [{ value: 50, units: ['cm'], sig_figs: 1 }, 'cm 50.', 'precision'],
    [{ value: 50, sig_figs: 1 }, 'L = 50.', 'precision'],
    [{ value: 5000, sig_figs: 1 }, '5,000.', 'precision'],
    [{ value: 5000, sig_figs: 1 }, '5 000.', 'precision'],
    [{ value: 5000, sig_figs: 1 }, '5٬000.', 'precision'],
    [{ value: 5000, sig_figs: 1 }, '5×10³.', 'invalid'],
    [{ value: 5000, sig_figs: 1 }, '5×10^3.', 'invalid'],
    [{ value: 5000, sig_figs: 1 }, '5e3.', 'wrong_unit'],
    [{ value: -50, sig_figs: 1 }, '-50.', 'precision'],
    [{ value: 37.7, decimal_places: 1 }, '37,7.', 'invalid'],
    [{ value: 1.5, allow_fraction: true }, '1 1/2.', 'invalid'],
    [{ value: 0.75, allow_fraction: true }, '3/4.', 'invalid'],
  ])('numeric %j keeps the point in %s (%s)', (key, text, feedback) =>
    expect(numericResult(key, text)).toEqual({ correct: false, feedback }),
  );

  it.each([
    [{ value: 37.7, decimal_places: 1 }, '٣٧٫٧.'],
    [{ value: 0.45 }, '٠٫٤٥.'],
    [{ value: 50, units: ['L.E.'], sig_figs: 1 }, '50 L.E.'],
    [{ value: 50, sig_figs: 2 }, '٥٠.'],
  ])('numeric %j accepts %s', (key, text) =>
    expect(numericResult(key, text)).toEqual({ correct: true, feedback: 'correct' }),
  );

  it.each([
    [{ value: 12, units: ['cm'] }, '12 cm..'],
    [{ value: 12, units: ['cm'] }, '12 cm.5'],
    [{ value: 12, units: ['cm'] }, '12 mm.'],
    [{ value: 0.45 }, '0.45..'],
    [{ value: 0.45 }, '0.46.'],
    [{ value: 37.7, decimal_places: 1 }, '37.70.'],
  ])('numeric %j refuses %s', (key, text) => expect(numericResult(key, text).correct).toBe(false));

  it.each([
    [['x = 7'], 'x = 7.'],
    [['k+8'], 'k+8.'],
    [['(1,5)'], '(1, 5).'],
    [['7'], '7.'],
    [['25pi'], '25π.'],
    [['11, 13, 15, ...'], '11, 13, 15, ...'],
  ])('exact %j accepts %s', (accepted, text) => expect(exactRight({ accepted }, text)).toBe(true));

  it.each([
    [['x = 7'], 'x = 7..'],
    [['x = 7'], 'x = 8.'],
    [['k+8'], 'k-8.'],
    [['(1,5)'], '(5, 1).'],
    [['11, 13, 15, ...'], '11, 13, 15.'],
  ])('exact %j refuses %s', (accepted, text) => expect(exactRight({ accepted }, text)).toBe(false));
});

describe('M-4: apostrophes and primes are one sign', () => {
  const key = { accepted: ["A'(6,2)", 'A′(6,2)'] };

  it.each(['A’(6,2)', 'A‘(6,2)', "A'(6,2)", 'A′(6,2)', 'a’ (6, 2)'])('accepts %s', (text) =>
    expect(exactRight(key, text)).toBe(true),
  );
  it('a double prime is two apostrophes', () => {
    expect(exactRight({ accepted: ["A''(6,2)"] }, 'A″(6,2)')).toBe(true);
    expect(exactRight({ accepted: ["A''(6,2)"] }, 'A’’(6,2)')).toBe(true);
    expect(exactRight({ accepted: ["A'(6,2)"] }, 'A″(6,2)')).toBe(false);
  });
  it('a key with one spelling takes the others', () => {
    expect(exactRight({ accepted: ["A'(6,2)"] }, 'A′(6,2)')).toBe(true);
    expect(exactRight({ accepted: ['A′(6,2)'] }, 'A’(6,2)')).toBe(true);
  });
  it.each(['A’(2,6)', 'A(6,2)', 'B’(6,2)', 'A’’(6,2)'])('refuses %s', (text) =>
    expect(exactRight(key, text)).toBe(false),
  );
});
