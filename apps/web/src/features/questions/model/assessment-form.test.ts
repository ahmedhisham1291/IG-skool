import { describe, expect, it } from 'vitest';

import {
  assessmentInputSchema,
  builderSize,
  builderSlots,
  checkAssessment,
  emptyAssessmentValues,
  moveItem,
  moveSlot,
  newAssessmentValues,
  setSlotMarks,
  totalMarks,
  type AssessmentFormValues,
  type BuilderItem,
} from './assessment-form';

const Q1 = '30000000-0000-4000-8000-000000000001';
const Q2 = '30000000-0000-4000-8000-000000000002';
const LESSON = '30000000-0000-4000-8000-000000000009';

function exam(change: Partial<AssessmentFormValues> = {}): AssessmentFormValues {
  return {
    ...emptyAssessmentValues(),
    kind: 'exam',
    title: 'Circles exam',
    placement: 'lesson',
    lessonId: LESSON,
    items: [
      { questionId: Q1, stem: 'One', type: 'mcq', marks: '1' },
      { questionId: Q2, stem: 'Two', type: 'numeric', marks: '3' },
    ],
    ...change,
  };
}

describe('checkAssessment', () => {
  it('builds the payload of an exam with its limits', () => {
    expect(checkAssessment(exam({ timeLimitMin: '20', maxAttempts: '2' }), null)).toEqual({
      ok: true,
      input: {
        id: null,
        kind: 'exam',
        title: 'Circles exam',
        lesson_id: LESSON,
        section_id: null,
        time_limit_s: 1200,
        max_attempts: 2,
        published: false,
        expected_updated_at: null,
        items: [
          { question_id: Q1, marks: 1 },
          { question_id: Q2, marks: 3 },
        ],
      },
    });
  });

  it("leaves a new exam's empty limits to the admin's settings", () => {
    expect(emptyAssessmentValues()).toMatchObject({ timeLimitMin: '', maxAttempts: '' });
    const check = checkAssessment(exam(), null);
    expect(check).toMatchObject({ ok: true, input: { time_limit_s: null, max_attempts: null } });
    const typed = checkAssessment(exam({ timeLimitMin: '30' }), null);
    expect(typed).toMatchObject({ ok: true, input: { time_limit_s: 1800, max_attempts: null } });
  });

  it('sends no limits for a quiz', () => {
    const check = checkAssessment(exam({ kind: 'quiz', timeLimitMin: 'x' }), null);
    expect(check).toMatchObject({ ok: true, input: { time_limit_s: null, max_attempts: null } });
  });

  it('points at wrong fields', () => {
    const check = checkAssessment(
      exam({ title: '', lessonId: '', timeLimitMin: '0', maxAttempts: '11' }),
      null,
    );
    expect(check).toEqual({
      ok: false,
      errors: { title: true, lessonId: true, timeLimitMin: true, maxAttempts: true },
    });
    const marks = exam();
    marks.items[1] = { questionId: Q2, stem: 'Two', type: 'numeric', marks: '1.5' };
    expect(checkAssessment(marks, null)).toEqual({ ok: false, errors: { marks: true } });
  });

  it('needs a question before publishing', () => {
    expect(checkAssessment(exam({ items: [], published: true }), null)).toEqual({
      ok: false,
      errors: { items: true },
    });
    expect(checkAssessment(exam({ items: [] }), null).ok).toBe(true);
  });

  it('refuses a payload a form could not make', () => {
    const base = checkAssessment(exam({ timeLimitMin: '20', maxAttempts: '2' }), null);
    if (!base.ok) throw new Error('fixture');
    const twice = { ...base.input, items: [base.input.items[0], base.input.items[0]] };
    expect(assessmentInputSchema.safeParse(twice).success).toBe(false);
    expect(assessmentInputSchema.safeParse({ ...base.input, section_id: LESSON }).success).toBe(
      false,
    );
    expect(assessmentInputSchema.safeParse({ ...base.input, extra: 1 }).success).toBe(false);
    expect(assessmentInputSchema.safeParse({ ...base.input, kind: 'quiz' }).success).toBe(false);
  });
});

describe('list helpers', () => {
  it('moves items within bounds', () => {
    expect(moveItem(['a', 'b', 'c'], 0, 1)).toEqual(['b', 'a', 'c']);
    expect(moveItem(['a', 'b', 'c'], 2, -1)).toEqual(['a', 'c', 'b']);
    expect(moveItem(['a', 'b'], 0, -1)).toEqual(['a', 'b']);
    expect(moveItem(['a', 'b'], 1, 1)).toEqual(['a', 'b']);
  });

  it('totals the marks typed', () => {
    expect(totalMarks(exam().items)).toBe(4);
    expect(totalMarks([{ questionId: Q1, stem: '', type: 'mcq', marks: '' }])).toBe(0);
  });

  it('reads limits and marks typed with Arabic-Indic digits', () => {
    const items = [{ questionId: Q1, stem: 'One', type: 'mcq' as const, marks: '٣' }];
    expect(totalMarks(items)).toBe(3);
    expect(
      checkAssessment(exam({ timeLimitMin: '٢٠', maxAttempts: '۲', items }), null),
    ).toMatchObject({
      ok: true,
      input: { time_limit_s: 1200, max_attempts: 2, items: [{ question_id: Q1, marks: 3 }] },
    });
  });
});

describe('newAssessmentValues', () => {
  it('attaches a new quiz or exam to the lesson named in the address', () => {
    expect(newAssessmentValues({ lesson: LESSON, kind: 'exam' })).toEqual({
      ...emptyAssessmentValues(),
      kind: 'exam',
      placement: 'lesson',
      lessonId: LESSON,
    });
    expect(newAssessmentValues({ lesson: [LESSON, Q1] }).kind).toBe('quiz');
  });

  it('starts blank when the address names no valid lesson', () => {
    expect(newAssessmentValues({})).toEqual(emptyAssessmentValues());
    expect(newAssessmentValues({ lesson: 'not-an-id', kind: 'exam' })).toEqual(
      emptyAssessmentValues(),
    );
  });

  it('ignores an unknown kind', () => {
    expect(newAssessmentValues({ lesson: LESSON, kind: 'survey' }).kind).toBe('quiz');
  });
});

// Slots (docs/adr/0115): the questions of one slot are alternatives, and a kid gets one per slot.
describe('slots', () => {
  const item = (id: string, slot: number | null, marks: string): BuilderItem => ({
    questionId: id,
    stem: id,
    type: 'numeric',
    marks,
    slot,
  });
  // A quiz of 3 slots with 2 alternatives each, and one question without a slot, in mixed order.
  const pooled = [
    item('a1', 1, '2'),
    item('b1', 2, '3'),
    item('d', null, '2'),
    item('a2', 1, '2'),
    item('b2', 2, '3'),
    item('c1', 3, '1'),
    item('c2', 3, '1'),
  ];

  it('counts one question and the marks of one alternative per slot', () => {
    expect(totalMarks(pooled)).toBe(8);
    expect(builderSize(pooled)).toEqual({ questions: 4, alternatives: 7, marks: 8 });
  });

  it('groups the alternatives of a slot, in the order of their first one', () => {
    expect(builderSlots(pooled).map((g) => g.map((i) => i.questionId))).toEqual([
      ['a1', 'a2'],
      ['b1', 'b2'],
      ['d'],
      ['c1', 'c2'],
    ]);
  });

  it('moves a slot as a whole and gives all its alternatives the same marks', () => {
    expect(moveSlot(pooled, 1, -1).map((i) => i.questionId)).toEqual([
      'b1',
      'b2',
      'a1',
      'a2',
      'd',
      'c1',
      'c2',
    ]);
    const marked = setSlotMarks(pooled, 0, '4');
    expect(marked.filter((i) => i.slot === 1).map((i) => i.marks)).toEqual(['4', '4']);
    expect(builderSize(marked).marks).toBe(10);
  });

  it('counts every question of an assessment without slots, as before', () => {
    expect(builderSize(exam().items)).toEqual({ questions: 2, alternatives: 2, marks: 4 });
  });
});
