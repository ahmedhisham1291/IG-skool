import { describe, expect, it } from 'vitest';
import { normaliseExact } from './exact.ts';
import { mark } from './mark.ts';
import type { ExactKey } from './schemas.ts';

const question = { type: 'exact', marks: 2 } as const;
const run = (key: ExactKey, text: string) => mark(question, key, { text });

describe('exact: equivalent forms', () => {
  it.each([
    [
      '25pi',
      [
        '25π',
        '25pi',
        '25*pi',
        '25 × π',
        '25 pi',
        'π25',
        'pi*25',
        '$25\\pi$',
        '25\\cdot\\pi',
        '25 · π',
        '25PI',
        '(25)(π)',
      ],
    ],
    [
      'pi/2',
      ['π/2', '\\frac{\\pi}{2}', '\\dfrac{π}{2}', '½π', '1/2 π', '(1/2)π', 'π ÷ 2', 'π\\div2'],
    ],
    ['2sqrt(3)', ['2√3', '2 sqrt 3', '2\\sqrt{3}', '√3 × 2', '2*sqrt(3)', '2√(3)']],
    ['x^2', ['x²', 'x**2', 'x^{2}', 'x ^ 2', 'X^2']],
    ['3x+2', ['2+3x', '3*x + 2', '2 + x*3', '(3x+2)']],
    ['x-2', ['-2+x', 'x − 2', 'x – 2', '-2 + x']],
    ['5/9', ['\\frac{5}{9}', '5 / 9', '(5)/(9)']],
    ['0.5', ['.5', '0.50', '00.5']],
    ['(x+1)(x-1)', ['(x-1)(x+1)', '(1+x)(x-1)', '(x+1)*(x-1)']],
    ['∛x', ['\\sqrt[3]{x}', 'cbrt(x)', 'cbrt x']],
    ['x^-2', ['x^(-2)', 'x^{-2}', 'x⁻²']],
    ['-3x', ['-(3x)', '3·(-x)', '-x*3']],
    ['x = 3', ['x=3', ' x  =  3 ']],
    ['8π/3', ['\\frac{8\\pi}{3}', '8/3 π', '(8/3)π', '\\frac{8}{3}\\pi']],
    ['2πr', ['2rπ', 'r*2*pi', '2 \\pi r']],
  ])('%s', (accepted, forms) => {
    for (const form of forms)
      expect(run({ accepted: [accepted] }, form).isCorrect, form).toBe(true);
  });
});

// Where the question asks for a form; without one, equal answers are right (equal-answers.test.ts).
describe('exact: different forms stay different', () => {
  it.each([
    ['25pi', ['78.5', '78.54', '25', 'pi', '5pi', '25pi^2', '25+pi', '-25pi']],
    ['2sqrt(3)', ['sqrt(12)', '3.46', '2sqrt3+1', 'sqrt(3)/2', '2^3']],
    ['1/2', ['0.5', '2/1', '2/4', '1 2', '12']],
    ['3x+2', ['3x-2', '3(x+2)', '5x', '2x+3']],
    ['x^2', ['2x', 'x2', 'x^3', '(x^2)^1']],
    ['x = 3', ['3 = x', 'x=-3', 'x:3']],
  ])('%s', (accepted, forms) => {
    for (const form of forms)
      expect(run({ accepted: [accepted], form: 'simplest' }, form).isCorrect, form).toBe(false);
  });
});

describe('exact: keys', () => {
  it('accepts any listed form', () => {
    const key = { accepted: ['25pi', '78.5'] };
    expect(run(key, '25π').isCorrect).toBe(true);
    expect(run(key, '78.50').isCorrect).toBe(true);
    expect(run(key, '78.6').isCorrect).toBe(false);
  });

  it('ignores case unless asked', () => {
    expect(run({ accepted: ['AB'] }, 'ab').isCorrect).toBe(true);
    expect(run({ accepted: ['AB'], case_sensitive: true }, 'ab').isCorrect).toBe(false);
    expect(run({ accepted: ['AB'], case_sensitive: true }, 'AB').isCorrect).toBe(true);
  });

  it('strips accepted units and can require them', () => {
    const key = { accepted: ['25pi'], units: ['cm^2'] };
    expect(run(key, '25π cm²').isCorrect).toBe(true);
    expect(run(key, '25π').isCorrect).toBe(true);
    expect(run(key, '25π cm²').normalised).toBe('25*π cm^2');
    expect(run({ ...key, unit_required: true }, '25π').feedback).toBe('missing_unit');
    expect(run(key, '25π m²').isCorrect).toBe(false);
  });

  it('compares unreadable text by its letters', () => {
    const key = { accepted: ['x = 2 or x = -3'] };
    expect(run(key, 'x=2 or x=-3').isCorrect).toBe(true);
    expect(run(key, 'x=2 or x=3').feedback).toBe('incorrect');
  });

  it('reports feedback codes', () => {
    const key = { accepted: ['25pi'] };
    expect(run(key, '').feedback).toBe('no_answer');
    expect(run(key, '5pi').feedback).toBe('incorrect');
    expect(run(key, '25π?!').feedback).toBe('invalid');
  });
});

describe('normaliseExact', () => {
  it.each([
    ['25 × π', '25*π'],
    ['π/2', 'π/2'],
    ['2√3', '2*sqrt(3)'],
    ['3x+2', '2+3*x'],
    ['x-2', '-2+x'],
    ['-(x+1)', '-(1+x)'],
    ['x^-2', 'x^(-2)'],
    ['1/x^2', '1/(x^2)'],
    ['a/b/c', 'a/(b*c)'],
    ['\\sqrt[3]{x}', '\\sqrt[3](x)'],
    ['\\sqrt[2]{x}', 'sqrt(x)'],
    ['007', '7'],
    ['2.0', '2'],
    ['', ''],
  ])('%s → %s', (input, expected) => {
    expect(normaliseExact(input)).toBe(expected);
  });

  it.each([
    ['٢٥π', '25*π'],
    ['۲۵π', '25*π'],
    ['٢√٣', '2*sqrt(3)'],
    ['x = ٣', 'x=3'],
  ])('reads Arabic digits: %s → %s', (input, expected) => {
    expect(normaliseExact(input)).toBe(expected);
  });

  it('refuses deep nesting without crashing', () => {
    const deep = '('.repeat(150) + 'x' + ')'.repeat(150);
    expect(() => normaliseExact(deep)).not.toThrow();
  });
});

describe('exact: Arabic digits', () => {
  it.each([
    [{ accepted: ['25pi'] }, '٢٥π', true],
    [{ accepted: ['25pi'] }, '۲۵π', true],
    [{ accepted: ['5'] }, '٥', true],
    [{ accepted: ['2.5'] }, '٢٫٥', true],
    [{ accepted: ['25pi'] }, '٢٦π', false],
    [{ accepted: ['5'] }, '٦', false],
    [{ accepted: ['2.5'] }, '٢٥', false],
  ])('%j: %s → %s', (key, text, correct) => {
    expect(run(key, text).isCorrect).toBe(correct);
  });

  it('marks a wrong answer in Arabic digits incorrect, not unreadable', () => {
    expect(run({ accepted: ['25pi'] }, '٢٦π').feedback).toBe('incorrect');
  });
});
