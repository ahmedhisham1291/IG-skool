import { describe, expect, it } from 'vitest';

import { authoredQuestionSchema } from './question.ts';

const mcq = {
  type: 'mcq',
  stem_md: 'Which is prime?',
  options: [
    { id: 'a', text_md: '$9$' },
    { id: 'b', text_md: '$7$' },
  ],
  answer_key: { correct: 'b' },
};

describe('authoredQuestionSchema', () => {
  it('accepts each type with defaults', () => {
    expect(authoredQuestionSchema.parse(mcq)).toMatchObject({
      marks: 1,
      calculator: true,
      tags: [],
      solution_md: '',
    });
    expect(
      authoredQuestionSchema.parse({ type: 'numeric', stem_md: 'x', answer_key: { value: 2 } }),
    ).toMatchObject({ options: null });
    expect(
      authoredQuestionSchema.parse({ type: 'exact', stem_md: 'x', answer_key: { accepted: ['2'] } })
        .type,
    ).toBe('exact');
  });

  it('needs the correct option to be an option', () => {
    const result = authoredQuestionSchema.safeParse({ ...mcq, answer_key: { correct: 'c' } });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(['answer_key', 'correct']);
  });

  it('refuses duplicate option ids and too few options', () => {
    const dup = { ...mcq, options: [mcq.options[0], { id: 'a', text_md: 'x' }] };
    expect(authoredQuestionSchema.safeParse(dup).success).toBe(false);
    expect(authoredQuestionSchema.safeParse({ ...mcq, options: [mcq.options[1]] }).success).toBe(
      false,
    );
  });

  it('refuses a key of another type and options on a numeric question', () => {
    expect(
      authoredQuestionSchema.safeParse({
        type: 'numeric',
        stem_md: 'x',
        answer_key: { correct: 'a' },
      }).success,
    ).toBe(false);
    expect(
      authoredQuestionSchema.safeParse({
        type: 'numeric',
        stem_md: 'x',
        options: mcq.options,
        answer_key: { value: 1 },
      }).success,
    ).toBe(false);
  });

  it('refuses a rounded key with fractions allowed until it has a tolerance', () => {
    const q = {
      type: 'numeric',
      stem_md: 'x',
      answer_key: { value: 0.333333, allow_fraction: true },
    };
    const refused = authoredQuestionSchema.safeParse(q);
    expect(refused.success).toBe(false);
    expect(refused.error?.issues[0]?.path).toEqual(['answer_key', 'tolerance']);
    const withTolerance = { ...q, answer_key: { ...q.answer_key, tolerance: { abs: 0.000001 } } };
    expect(authoredQuestionSchema.safeParse(withTolerance).success).toBe(true);
  });

  it('refuses an empty stem, bad marks and bad tags', () => {
    expect(authoredQuestionSchema.safeParse({ ...mcq, stem_md: '   ' }).success).toBe(false);
    expect(authoredQuestionSchema.safeParse({ ...mcq, marks: 0 }).success).toBe(false);
    expect(authoredQuestionSchema.safeParse({ ...mcq, marks: 1.5 }).success).toBe(false);
    expect(authoredQuestionSchema.safeParse({ ...mcq, tags: ['<b>'] }).success).toBe(false);
    expect(
      authoredQuestionSchema.safeParse({
        ...mcq,
        tags: Array.from({ length: 13 }, (_, i) => `t${i}`),
      }).success,
    ).toBe(false);
  });
});
