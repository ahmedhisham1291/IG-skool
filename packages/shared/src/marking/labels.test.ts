// W120: a numeric answer typed with its name (`x = 4`), and the opt-in words of `kind`.
import { describe, expect, it } from 'vitest';

import { mark } from './mark.ts';

const numeric = { type: 'numeric', marks: 1 } as const;
const exact = { type: 'exact', marks: 1 } as const;

function feedback(key: object, text: string, question: object = numeric): string {
  return mark(question, key, { text }).feedback;
}

describe('a name and = before a numeric answer (review notes, 15 Dec)', () => {
  it.each([
    [4, 'x = 4'],
    [11, 'x=11'],
    [-5, 'y = -5'],
    [-5, 'y = −5'],
    [40, 'k = 40'],
    [25, 'n = 25'],
    [2, 'm = 2'],
    [-1.5, 'm = -1.5'],
    [-5, 'c = -5'],
    [40, 't = 40'],
    [4, 'h = 4'],
    [63, 'V = 63'],
    [60, 'θ = 60'],
    [2, 'gradient = 2'],
    [3, 'SF = 3'],
    [3, 'scale factor = 3'],
    [4, 'y-intercept = 4'],
    [7, 'x_1 = 7'],
    [7, 'x₁ = 7'],
  ])('%d: %s', (value, text) => expect(feedback({ value }, text)).toBe('correct'));

  it('reads the unit after the name', () => {
    expect(feedback({ value: 63, units: ['cm^3'] }, 'V = 63 cm³')).toBe('correct');
    expect(feedback({ value: 63, units: ['cm^3'] }, 'V = 63 cm²')).toBe('wrong_unit');
  });

  it('a wrong value with a name is incorrect, not right', () => {
    expect(feedback({ value: 4 }, 'x = 5')).toBe('incorrect');
    expect(feedback({ value: 4 }, 'x = -4')).toBe('incorrect');
  });

  it('keeps precision rules after the name', () => {
    expect(feedback({ value: 12.566, sig_figs: 3 }, 'A = 12.6')).toBe('correct');
    expect(feedback({ value: 12.566, sig_figs: 3 }, 'A = 12.57')).toBe('precision');
  });

  it.each([
    '2x = 4',
    'x + 1 = 4',
    'x² = 4',
    'x2 = 4',
    'x = y = 4',
    'x =',
    '= 4',
    '4 = x',
    'x = 4 or x = -4',
  ])('does not read %s', (text) => expect(feedback({ value: 4 }, text)).not.toBe('correct'));

  it('reads x = 2 + 2 since docs/adr/0145, but not where the question asks for one number', () => {
    expect(feedback({ value: 4 }, 'x = 2 + 2')).toBe('correct');
    expect(feedback({ value: 4, form: 'number' }, 'x = 2 + 2')).toBe('wrong_form');
  });

  it('reads an exact answer the same way; a key that is an equation keeps its name (0139)', () => {
    expect(feedback({ accepted: ['3'] }, 'x = 3', exact)).toBe('correct');
    expect(feedback({ accepted: ['x = 3'] }, 'x = 3', exact)).toBe('correct');
    expect(feedback({ accepted: ['x = 3'] }, '3', exact)).toBe('incorrect');
    expect(feedback({ accepted: ['2x+1'] }, 'y = 2x+1', exact)).toBe('correct');
  });
});

describe('kind: position', () => {
  const key = { value: 8, kind: 'position' };
  it.each([
    '8',
    '8th',
    'the 8th',
    '8th term',
    'position 8',
    'pattern 8',
    'term 8',
    'n = 8',
    '8 th',
  ])('accepts %s', (text) => expect(feedback(key, text)).toBe('correct'));
  it.each(['22nd', '22nd term', 'pattern 22'])('accepts %s for 22', (text) =>
    expect(feedback({ value: 22, kind: 'position' }, text)).toBe('correct'),
  );
  it.each(['8nd', '9th', 'position 9', '8.5th', 'not 8', 'about 8'])('refuses %s', (text) =>
    expect(feedback(key, text)).not.toBe('correct'),
  );
  it('without kind the words are not read: 8th may mean one eighth', () => {
    expect(feedback({ value: 8 }, '8th')).not.toBe('correct');
    expect(feedback({ value: 8 }, 'position 8')).not.toBe('correct');
  });
});

describe('kind: multiplier', () => {
  const key = { value: 3, kind: 'multiplier' };
  it.each([
    '3',
    '×3',
    'x3',
    'X 3',
    '*3',
    'scale factor 3',
    'scale factor of 3',
    'SF = 3',
    'k = 3',
    '3 times',
    'times 3',
    '3x',
    '3 x',
    '3×',
    '3X',
  ])('accepts %s', (text) => expect(feedback(key, text)).toBe('correct'));
  it('reads a fraction after the sign when the key allows fractions', () => {
    const third = {
      value: 1 / 3,
      tolerance: { abs: 0.001 },
      allow_fraction: true,
      kind: 'multiplier',
    };
    expect(feedback(third, '×1/3')).toBe('correct');
    expect(feedback(third, 'k = 1/3')).toBe('correct');
  });
  it.each(['×4', '4x', '×3x', 'x3x', '3xx', '-3 times', 'x', '3 x 3'])('refuses %s', (text) =>
    expect(feedback(key, text)).not.toBe('correct'),
  );
  it('without kind the words are not read: "10 times" is not a difference of 10', () => {
    expect(feedback({ value: 10 }, '10 times')).not.toBe('correct');
    expect(feedback({ value: 3 }, '×3')).not.toBe('correct');
    expect(feedback({ value: 3 }, '3x')).not.toBe('correct');
  });
  it('refuses an unknown kind in the key', () => {
    expect(() => mark(numeric, { value: 3, kind: 'count' }, { text: '3' })).toThrow();
  });
});

describe('kind: bearing (W134)', () => {
  const key = { value: 45, kind: 'bearing', units: ['°', 'degrees', 'deg', 'degree'] };
  it.each(['045', '045°', '045 °', '045º', '045 degrees', '045.0', 'bearing = 045'])(
    'accepts %s',
    (text) => expect(feedback(key, text)).toBe('correct'),
  );
  it.each(['45', '45°', '45 degrees', '0045', '45.0', '+045'])(
    'marks %s as the right value in the wrong form',
    (text) => expect(feedback(key, text)).toBe('wrong_form'),
  );
  it('marks a wrong value as incorrect, whatever its form', () => {
    expect(feedback(key, '046')).toBe('incorrect');
    expect(feedback(key, '315')).toBe('incorrect');
  });
  it('leaves a bearing of 100 or more as it was', () => {
    const southWest = { value: 225, kind: 'bearing', units: ['°'] };
    expect(feedback(southWest, '225')).toBe('correct');
    expect(feedback(southWest, '225°')).toBe('correct');
    expect(feedback(southWest, '0225')).toBe('wrong_form');
  });
  it('without kind 45 and 045 are the same number, as before', () => {
    expect(feedback({ value: 45 }, '45')).toBe('correct');
    expect(feedback({ value: 45 }, '045')).toBe('correct');
  });
  it('refuses a bearing key outside 0 up to 360', () => {
    expect(() => mark(numeric, { value: 360, kind: 'bearing' }, { text: '360' })).toThrow();
    expect(() => mark(numeric, { value: -10, kind: 'bearing' }, { text: '350' })).toThrow();
  });
});

describe('the words of a kind around Arabic-Indic and Persian digits (review 15 Dec night)', () => {
  // A phone keyboard set to Arabic types ٠ to ٩ (or the Persian ۰ to ۹): the readers of a kind
  // see the digits as 0-9, as the number readers already did (#204).
  it.each([
    [{ value: 225, kind: 'bearing' }, '٢٢٥'],
    [{ value: 225, kind: 'bearing', units: ['°'] }, '٢٢٥°'],
    [{ value: 225, kind: 'bearing' }, '۲۲۵'],
    [{ value: 45, kind: 'bearing', units: ['degrees'] }, '٠٤٥ degrees'],
    [{ value: 45, kind: 'bearing' }, '٠٤٥'],
    [{ value: 3, kind: 'multiplier' }, '٣x'],
    [{ value: 3, kind: 'multiplier' }, '×٣'],
    [{ value: 3, kind: 'multiplier' }, 'x ٣'],
    [{ value: 3, kind: 'multiplier' }, '٣ times'],
    [{ value: 3, kind: 'multiplier' }, 'scale factor ۳'],
    [{ value: 12, kind: 'multiplier' }, '×١٢'],
    [{ value: 8, kind: 'position' }, '٨th'],
    [{ value: 22, kind: 'position' }, 'the ٢٢nd term'],
    [{ value: 10, kind: 'position' }, 'position ۱۰'],
  ])('%j accepts %s', (key, text) => expect(feedback(key, text)).toBe('correct'));
  it.each([
    [{ value: 45, kind: 'bearing' }, '٤٥', 'wrong_form'],
    [{ value: 45, kind: 'bearing' }, '٠٠٤٥', 'wrong_form'],
    [{ value: 45, kind: 'bearing' }, '٠٤٦', 'incorrect'],
    [{ value: 3, kind: 'multiplier' }, '×٣x', 'invalid'],
    [{ value: 3, kind: 'multiplier' }, '٤x', 'incorrect'],
    [{ value: 8, kind: 'position' }, '٨nd', 'wrong_unit'],
  ])('%j keeps %s as %s', (key, text, expected) => expect(feedback(key, text)).toBe(expected));
});

describe('a bearing typed with the full stop that ends a sentence (review 15 Dec night)', () => {
  it.each([
    [225, '225.'],
    [45, '045.'],
    [45, '045°.'],
    [225, '٢٢٥.'],
  ])('%d accepts %s', (value, text) =>
    expect(feedback({ value, kind: 'bearing', units: ['°'] }, text)).toBe('correct'),
  );
  it('still asks for three figures: 45. is the wrong form', () => {
    expect(feedback({ value: 45, kind: 'bearing' }, '45.')).toBe('wrong_form');
    expect(feedback({ value: 45, kind: 'bearing' }, '0045.')).toBe('wrong_form');
  });
});
