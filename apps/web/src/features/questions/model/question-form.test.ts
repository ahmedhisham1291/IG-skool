import { describe, expect, it } from 'vitest';

import {
  checkQuestion,
  emptyQuestionValues,
  hiddenError,
  nextOptionId,
  splitList,
  toFormValues,
  type QuestionFormValues,
} from './question-form';
import { tryAnswer } from './try-it';

function mcq(): QuestionFormValues {
  return {
    ...emptyQuestionValues('mcq'),
    stem_md: 'Which is prime?',
    options: [
      { id: 'a', text_md: '9' },
      { id: 'b', text_md: '7' },
    ],
    correct: 'b',
  };
}

function numeric(change: Partial<QuestionFormValues> = {}): QuestionFormValues {
  return { ...emptyQuestionValues('numeric'), stem_md: 'Area?', value: '12.566', ...change };
}

describe('checkQuestion', () => {
  it('accepts a complete multiple-choice question', () => {
    const check = checkQuestion({ ...mcq(), tags: 'Number, primes, number', marks: '2' });
    expect(check).toMatchObject({
      ok: true,
      question: { type: 'mcq', marks: 2, tags: ['number', 'primes'], answer_key: { correct: 'b' } },
    });
  });

  it('points at the fields that are wrong', () => {
    const check = checkQuestion({ ...mcq(), stem_md: ' ', correct: '', marks: 'two' });
    expect(check).toEqual({ ok: false, errors: { stem_md: true, correct: true, marks: true } });
  });

  it('needs option text', () => {
    const values = mcq();
    values.options[0] = { id: 'a', text_md: '' };
    expect(checkQuestion(values)).toEqual({ ok: false, errors: { options: true } });
  });

  it('builds a numeric key with precision, tolerance and units', () => {
    const check = checkQuestion(
      numeric({
        precision: 'sig_figs',
        precisionAmount: '3',
        units: 'cm^2, cm²',
        unitRequired: true,
      }),
    );
    expect(check).toMatchObject({
      ok: true,
      question: {
        answer_key: { value: 12.566, sig_figs: 3, units: ['cm^2', 'cm²'], unit_required: true },
      },
    });
    expect(checkQuestion(numeric({ tolerance: '0.01' }))).toMatchObject({
      ok: true,
      question: { answer_key: { tolerance: { abs: 0.01 } } },
    });
  });

  it('asks for a tolerance when the value looks rounded and fractions are allowed', () => {
    expect(checkQuestion(numeric({ value: '0.333333', allowFraction: true }))).toEqual({
      ok: false,
      errors: { tolerance: true },
    });
    expect(
      checkQuestion(numeric({ value: '0.333333', allowFraction: true, tolerance: '0.000001' })),
    ).toMatchObject({ ok: true });
    expect(checkQuestion(numeric({ value: '0.333333' }))).toMatchObject({ ok: true });
  });

  it('reports numeric problems on their fields', () => {
    expect(checkQuestion(numeric({ value: 'twelve' }))).toEqual({
      ok: false,
      errors: { value: true },
    });
    expect(checkQuestion(numeric({ precision: 'decimal_places', precisionAmount: '' }))).toEqual({
      ok: false,
      errors: { precisionAmount: true },
    });
    expect(checkQuestion(numeric({ tolerance: '-1' }))).toEqual({
      ok: false,
      errors: { tolerance: true },
    });
    expect(checkQuestion(numeric({ unitRequired: true }))).toEqual({
      ok: false,
      errors: { units: true },
    });
  });

  it('puts the rules of the whole key on fields the form draws', () => {
    const asked = (fields: Record<string, unknown>) => ({
      keptKey: { type: 'numeric' as const, fields },
    });
    const cases: [Partial<QuestionFormValues>, object][] = [
      [asked({ written_as: ['simplest_fraction'] }), { allowFraction: true }],
      [{ kind: 'bearing', value: '400' }, { value: 'bearing' }],
      [{ kind: 'bearing', value: '360' }, { value: 'bearing' }],
      [
        { kind: 'bearing', value: '-1', unitRequired: true },
        { value: 'bearing', units: true },
      ],
      [asked({ unknown_rule: true }), { answerKey: true }],
    ];
    for (const [change, errors] of cases) {
      const values = numeric(change);
      expect(checkQuestion(values)).toEqual({ ok: false, errors });
      expect(hiddenError(errors, values)).toBe('answerKey' in errors ? 'answerKey' : null);
    }
    expect(checkQuestion(numeric(asked({ written_as: ['decimal'] })))).toMatchObject({ ok: true });
  });

  it('knows an error on a field that is not drawn', () => {
    expect(hiddenError({ precisionAmount: true }, numeric())).toBe('precisionAmount');
    expect(hiddenError({ precisionAmount: true }, numeric({ precision: 'sig_figs' }))).toBeNull();
    expect(hiddenError({ options: true }, numeric())).toBe('options');
    expect(hiddenError({}, numeric())).toBe('answerKey');
  });

  it('reads numbers typed with Arabic-Indic digits', () => {
    const check = checkQuestion(
      numeric({ value: '١٢.٥٦٦', precision: 'sig_figs', precisionAmount: '٣', marks: '۲' }),
    );
    expect(check).toMatchObject({
      ok: true,
      question: { marks: 2, answer_key: { value: 12.566, sig_figs: 3 } },
    });
  });

  it('builds an exact key from one answer per line', () => {
    const values = { ...emptyQuestionValues('exact'), stem_md: 'x', accepted: '25pi\n\n 25π \n' };
    expect(checkQuestion(values)).toMatchObject({
      ok: true,
      question: { answer_key: { accepted: ['25pi', '25π'] }, options: null },
    });
    expect(checkQuestion({ ...values, accepted: '' })).toEqual({
      ok: false,
      errors: { accepted: true },
    });
  });
});

describe('toFormValues', () => {
  it('round-trips each type', () => {
    for (const values of [
      mcq(),
      numeric({
        precision: 'decimal_places',
        precisionAmount: '2',
        units: 'cm',
        allowFraction: true,
        kind: 'multiplier',
      }),
      { ...emptyQuestionValues('exact'), stem_md: 's', accepted: '2sqrt(3)', caseSensitive: true },
    ]) {
      const check = checkQuestion(values);
      if (!check.ok) throw new Error('invalid fixture');
      const back = toFormValues(check.question);
      expect(checkQuestion(back)).toEqual(check);
    }
  });

  const stored = (type: 'numeric' | 'exact', answer_key: object) => ({
    type,
    stem_md: 's',
    options: null,
    marks: 1,
    calculator: true,
    tags: [],
    answer_key,
    solution_md: '',
  });
  const saved = (values: QuestionFormValues) => {
    const check = checkQuestion(values);
    if (!check.ok) throw new Error('invalid form');
    return check.question.answer_key;
  };

  it('shows the kind of a numeric key and saves it back (W134)', () => {
    const values = toFormValues(stored('numeric', { value: 45, kind: 'bearing', units: ['°'] }));
    expect(values.kind).toBe('bearing');
    expect(saved(values)).toEqual({ value: 45, kind: 'bearing', units: ['°'] });
    expect(saved({ ...values, kind: '' })).toEqual({ value: 45, units: ['°'] });
  });

  it('keeps a relative tolerance it does not show when the question is saved (W134)', () => {
    const key = { value: 2.5, tolerance: { rel: 0.01 }, kind: 'multiplier' };
    const values = toFormValues(stored('numeric', key));
    expect(values.tolerance).toBe('');
    expect(saved(values)).toEqual(key);
    expect(saved({ ...values, value: '3' })).toEqual({ ...key, value: 3 });
  });

  it('keeps the comparative words of a key when the question is saved (adr 0119)', () => {
    const key = { value: 4, units: ['players'], comparatives: ['more'] };
    const values = toFormValues(stored('numeric', key));
    expect(values.keptKey).toEqual({ type: 'numeric', fields: { comparatives: ['more'] } });
    expect(saved(values)).toEqual(key);
    expect(saved({ ...values, value: '5', units: 'goals' })).toEqual({
      value: 5,
      units: ['goals'],
      comparatives: ['more'],
    });
  });

  it('lets a typed absolute tolerance replace a kept relative one', () => {
    const values = toFormValues(stored('numeric', { value: 2.5, tolerance: { rel: 0.01 } }));
    expect(saved({ ...values, tolerance: '0.1' })).toEqual({ value: 2.5, tolerance: { abs: 0.1 } });
  });

  it('drops the kept fields when the type changes', () => {
    const values = toFormValues(stored('numeric', { value: 2.5, tolerance: { rel: 0.01 } }));
    const asExact = { ...values, type: 'exact' as const, accepted: '5/2' };
    expect(saved(asExact)).toEqual({ accepted: ['5/2'] });
  });

  it('keeps nothing when the form shows every field', () => {
    expect(toFormValues(stored('numeric', { value: 1, tolerance: { abs: 0.1 } })).keptKey).toBe(
      null,
    );
    expect(toFormValues(stored('exact', { accepted: ['x'], case_sensitive: true })).keptKey).toBe(
      null,
    );
  });

  it('keeps the row when a stored key is malformed', () => {
    const values = toFormValues({
      type: 'numeric',
      stem_md: 's',
      options: null,
      marks: 3,
      calculator: false,
      tags: ['a'],
      answer_key: { nope: true },
      solution_md: '',
    });
    expect(values).toMatchObject({ stem_md: 's', marks: '3', value: '', tags: 'a' });
  });
});

describe('helpers', () => {
  it('splits lists', () => {
    expect(splitList(' a, ,b ')).toEqual(['a', 'b']);
  });
  it('finds the next option id', () => {
    expect(
      nextOptionId([
        { id: 'a', text_md: '' },
        { id: 'c', text_md: '' },
      ]),
    ).toBe('b');
    expect(nextOptionId('abcdefgh'.split('').map((id) => ({ id, text_md: '' })))).toBeNull();
  });
});

describe('tryAnswer', () => {
  it('marks with the engine', () => {
    expect(tryAnswer(mcq(), 'b')).toMatchObject({
      ok: true,
      result: { isCorrect: true, marksAwarded: 1 },
    });
    expect(tryAnswer(mcq(), '')).toMatchObject({ ok: true, result: { feedback: 'no_answer' } });
    const n = numeric({ precision: 'sig_figs', precisionAmount: '3' });
    expect(tryAnswer(n, '12.57')).toMatchObject({ ok: true, result: { feedback: 'precision' } });
    expect(tryAnswer(n, '12.6')).toMatchObject({ ok: true, result: { isCorrect: true } });
  });

  it('waits for a complete question', () => {
    expect(tryAnswer({ ...mcq(), correct: '' }, 'b')).toEqual({ ok: false, reason: 'incomplete' });
  });
});
