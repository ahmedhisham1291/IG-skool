import { parseLessonPack } from '@ig-skool/shared';
import { describe, expect, it } from 'vitest';

import { buildLessonPack, packFileName, type ExportQuestion } from './pack-export';

const q = (id: string, change: Partial<ExportQuestion> = {}): ExportQuestion => ({
  id,
  type: 'numeric',
  stem_md: `Stem ${id}`,
  options: null,
  marks: 2,
  calculator: true,
  tags: ['t'],
  answer_key: { value: 1 },
  solution_md: 'S',
  ...change,
});

describe('buildLessonPack', () => {
  const choice = q('c', {
    type: 'mcq',
    marks: 1,
    options: [
      { id: 'a', text_md: '1' },
      { id: 'b', text_md: '2' },
    ],
    answer_key: { correct: 'a' },
  });
  const pack = buildLessonPack({
    title: 'Circles',
    summary: '',
    notes_md: 'Notes',
    lab_slug: null,
    assessments: [
      {
        kind: 'exam',
        title: 'Exam',
        time_limit_s: 900,
        max_attempts: 1,
        items: [
          { question: q('x'), marks: 5 },
          { question: q('y'), marks: 2 },
        ],
      },
      {
        kind: 'quiz',
        title: 'Quiz',
        time_limit_s: null,
        max_attempts: null,
        items: [{ question: choice, marks: 1 }],
      },
    ],
  });

  it('is a valid pack that imports back', () => {
    const result = parseLessonPack(JSON.stringify(pack));
    expect(result.ok).toBe(true);
  });

  it('names questions by first appearance, quiz first, and keeps assessment marks', () => {
    expect((pack.questions as Array<{ ref: string }>).map((p) => p.ref)).toEqual([
      'q1',
      'q2',
      'q3',
    ]);
    expect(pack.quiz?.questions).toEqual([{ ref: 'q1' }]);
    expect(pack.exam?.questions).toEqual([{ ref: 'q2', marks: 5 }, { ref: 'q3' }]);
    expect(pack.exam).toMatchObject({ time_limit_s: 900, max_attempts: 1 });
  });

  it('keeps the slots of a pool (docs/adr/0115)', () => {
    const pooled = buildLessonPack({
      title: 'Circles',
      summary: '',
      notes_md: '',
      lab_slug: null,
      assessments: [
        {
          kind: 'quiz',
          title: 'Quiz',
          time_limit_s: null,
          max_attempts: null,
          items: [
            { question: q('x'), marks: 2, slot: 1 },
            { question: q('y'), marks: 2, slot: 1 },
            { question: q('z'), marks: 2, slot: null },
          ],
        },
      ],
    });
    expect(pooled.quiz?.questions).toEqual([
      { ref: 'q1', slot: 1 },
      { ref: 'q2', slot: 1 },
      { ref: 'q3' },
    ]);
  });

  it('leaves out empty assessments and a missing lab', () => {
    const empty = buildLessonPack({
      title: 'L',
      summary: '',
      notes_md: '',
      lab_slug: null,
      assessments: [],
    });
    expect(empty.quiz).toBeUndefined();
    expect(empty.exam).toBeUndefined();
    expect(empty.lesson).not.toHaveProperty('lab_slug');
  });

  it("keeps the lesson's lab", () => {
    const pack = buildLessonPack({
      title: 'L',
      summary: '',
      notes_md: '',
      lab_slug: 'y8-1-3-square-cube-roots',
      assessments: [],
    });
    expect(pack.lesson.lab_slug).toBe('y8-1-3-square-cube-roots');
  });

  it('names the file after the lesson', () => {
    expect(packFileName('Área of a circle!')).toBe('area-of-a-circle.lesson-pack.json');
    expect(packFileName('***')).toBe('lesson.lesson-pack.json');
  });
});
