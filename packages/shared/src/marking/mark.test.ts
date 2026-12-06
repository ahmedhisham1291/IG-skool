import { describe, expect, it } from 'vitest';
import { mark, MarkingError } from './mark.ts';
import { roundToDecimalPlaces, roundToSigFigs } from './numbers.ts';
import { answerSchemaFor, keySchemaFor } from './schemas.ts';

const mcq = {
  type: 'mcq',
  marks: 1,
  options: [
    { id: 'a', text_md: '$0.34$' },
    { id: 'b', text_md: '$0.75$' },
    { id: 'c', text_md: '$7.5$' },
  ],
} as const;

describe('mcq', () => {
  it('marks the correct option', () => {
    expect(mark(mcq, { correct: 'b' }, { choice: 'b' })).toEqual({
      isCorrect: true,
      marksAwarded: 1,
      maxMarks: 1,
      feedback: 'correct',
      normalised: 'b',
    });
  });

  it('marks another option wrong', () => {
    expect(mark(mcq, { correct: 'b' }, { choice: 'a' })).toMatchObject({
      isCorrect: false,
      marksAwarded: 0,
      feedback: 'incorrect',
    });
  });

  it.each([
    [{ choice: 'z' }, 'invalid'],
    [{ choice: '' }, 'invalid'],
    [{ choice: 1 }, 'invalid'],
    [{ text: 'b' }, 'invalid'],
    ['b', 'invalid'],
    [{ choice: 'b', extra: true }, 'invalid'],
    [null, 'no_answer'],
    [undefined, 'no_answer'],
  ])('answer %j → %s', (answer, feedback) => {
    expect(mark(mcq, { correct: 'b' }, answer)).toMatchObject({ isCorrect: false, feedback });
  });

  it('throws when the key names a missing option', () => {
    expect(() => mark(mcq, { correct: 'z' }, { choice: 'z' })).toThrow(MarkingError);
  });
});

describe('mark: inputs', () => {
  it('uses the marks of the question', () => {
    const q = { type: 'numeric', marks: 3 };
    expect(mark(q, { value: 1 }, { text: '1' }).marksAwarded).toBe(3);
    expect(mark(q, { value: 1 }, { text: '2' }).marksAwarded).toBe(0);
  });

  it.each([
    [{ type: 'essay', marks: 1 }],
    [{ type: 'numeric', marks: -1 }],
    [{ type: 'numeric', marks: 1.5 }],
    [{ type: 'mcq', marks: 1, options: [] }],
    [
      {
        type: 'mcq',
        marks: 1,
        options: [
          { id: 'a', text_md: '' },
          { id: 'a', text_md: '' },
        ],
      },
    ],
    [null],
  ])('throws MarkingError for the question %j', (q) => {
    expect(() => mark(q, { value: 1 }, { text: '1' })).toThrow(MarkingError);
  });

  it.each([
    ['numeric', { value: '1' }],
    ['numeric', { value: 1, sig_figs: 2, decimal_places: 1 }],
    ['numeric', { value: 1, unit_required: true }],
    ['numeric', { value: 1, tolerance: { abs: -1 } }],
    ['numeric', { value: 1, extra: 1 }],
    ['exact', { accepted: [] }],
    ['exact', { accepted: [''] }],
    ['exact', { accepted: 'x' }],
  ] as const)('throws MarkingError for the %s key %j', (type, key) => {
    expect(() => mark({ type, marks: 1 }, key, { text: '1' })).toThrow(MarkingError);
  });

  it('marks malformed numeric and exact answers invalid', () => {
    const tooLong = { text: '1'.repeat(201) };
    expect(mark({ type: 'numeric', marks: 1 }, { value: 1 }, tooLong).feedback).toBe('too_long');
    expect(mark({ type: 'exact', marks: 1 }, { accepted: ['1'] }, tooLong).feedback).toBe(
      'too_long',
    );
    expect(mark({ type: 'exact', marks: 1 }, { accepted: ['1'] }, { choice: 'a' }).feedback).toBe(
      'invalid',
    );
    expect(mark({ type: 'exact', marks: 1 }, { accepted: ['1'] }, 42).feedback).toBe('invalid');
  });
});

describe('schemas', () => {
  it('pick the key and answer schema by type', () => {
    expect(keySchemaFor('mcq').safeParse({ correct: 'b' }).success).toBe(true);
    expect(keySchemaFor('numeric').safeParse({ value: 0.4 }).success).toBe(true);
    expect(keySchemaFor('exact').safeParse({ accepted: ['25pi'] }).success).toBe(true);
    expect(answerSchemaFor('mcq').safeParse({ choice: 'b' }).success).toBe(true);
    expect(answerSchemaFor('numeric').safeParse({ text: '0.4' }).success).toBe(true);
    expect(answerSchemaFor('exact').safeParse({ text: '25π' }).success).toBe(true);
  });

  it('accept the keys in the seed', () => {
    expect(mark(mcq, { correct: 'b' }, { choice: 'b' }).isCorrect).toBe(true);
    expect(mark({ type: 'numeric', marks: 1 }, { value: 0.4 }, { text: '0.4' }).isCorrect).toBe(
      true,
    );
    const area = { accepted: ['25pi'], units: ['cm^2'] };
    expect(mark({ type: 'exact', marks: 2 }, area, { text: '25π cm²' }).isCorrect).toBe(true);
    expect(mark({ type: 'numeric', marks: 2 }, { value: 84 }, { text: '84' }).isCorrect).toBe(true);
  });
});

describe('rounding', () => {
  it.each([
    [1.005, 2, 1.01],
    [2.5, 0, 3],
    [-2.5, 0, -3],
    [1234.5678, -2, 1200],
    [0.000123456, 5, 0.00012],
  ])('%d to %d d.p. is %d', (value, places, expected) => {
    expect(roundToDecimalPlaces(value, places)).toBe(expected);
  });

  it.each([
    [123456, 2, 120000],
    [0.00123456, 3, 0.00123],
    [9.996, 3, 10],
    [-0.0455, 2, -0.046],
    [1e-7, 1, 1e-7],
  ])('%d to %d s.f. is %d', (value, figures, expected) => {
    expect(roundToSigFigs(value, figures)).toBe(expected);
  });
});
