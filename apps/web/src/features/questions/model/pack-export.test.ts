import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseLessonPack, withStoredFigures, type QuestionType } from '@ig-skool/shared';
import { describe, expect, it } from 'vitest';

import { buildLessonPack, packFileName, type ExportQuestion } from './pack-export';
import { checkQuestion, toFormValues } from './question-form';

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
  figure_source: null,
  ...change,
});

const oneTopic = { kind: 'lesson' as const, mistakes: [] };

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
    ...oneTopic,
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
      ...oneTopic,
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
      ...oneTopic,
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
      ...oneTopic,
      title: 'L',
      summary: '',
      notes_md: '',
      lab_slug: 'y8-1-3-square-cube-roots',
      assessments: [],
    });
    expect(pack.lesson.lab_slug).toBe('y8-1-3-square-cube-roots');
  });

  it('keeps the kind and the common mistakes through a round trip', () => {
    const mistakes = [
      { wrong_md: '$3^2 = 6$', why_md: 'That is $3 \\times 2$.', right_md: '$3^2 = 9$' },
      { wrong_md: '$2^3 = 6$', why_md: 'That is $2 \\times 3$.', right_md: '$2^3 = 8$' },
    ];
    const quiz = {
      kind: 'quiz' as const,
      title: 'Quiz',
      time_limit_s: null,
      max_attempts: null,
      items: [{ question: choice, marks: 1 }],
    };
    const base = { summary: '', notes_md: '', lab_slug: null };
    const recap = { ...base, title: 'Recap: powers', kind: 'recap' as const, mistakes: [] };
    for (const [lesson, expected] of [
      [
        { ...base, title: 'Powers', kind: 'lesson' as const, mistakes, assessments: [quiz] },
        { kind: 'lesson', mistakes },
      ],
      [
        { ...recap, assessments: [quiz] },
        { kind: 'recap', mistakes: [] },
      ],
      [
        { ...recap, assessments: [] },
        { kind: 'recap', mistakes: [] },
      ],
    ] as const) {
      const back = parseLessonPack(
        JSON.stringify(buildLessonPack({ ...lesson, assessments: [...lesson.assessments] })),
      );
      expect(back).toMatchObject({ ok: true, pack: { lesson: expected } });
    }
  });

  it('names the file after the lesson', () => {
    expect(packFileName('Área of a circle!')).toBe('area-of-a-circle.lesson-pack.json');
    expect(packFileName('***')).toBe('lesson.lesson-pack.json');
  });
});

describe('a question with a figure', () => {
  const file = new URL('../../../../../../docs/question-figures/examples.json', import.meta.url);
  const examples = JSON.parse(readFileSync(fileURLToPath(file), 'utf8')) as Record<
    string,
    unknown[]
  >;
  const authored = Object.values(examples).flat();
  const packOf = (questions: unknown) => {
    const parsed = parseLessonPack(
      JSON.stringify({
        format: 'ig-skool/lesson-pack',
        version: 1,
        lesson: { title: 'Figures' },
        questions,
      }),
    );
    if (!parsed.ok) throw new Error(JSON.stringify(parsed.issues));
    return parsed.pack.questions;
  };
  const imported = packOf(authored);
  // As the import stores them: the figures drawn, the author's own form beside the key.
  const stored = (withStoredFigures({ questions: imported }, () => 0.5).questions ?? []).map(
    (question, i): ExportQuestion => ({
      ...(question as unknown as ExportQuestion),
      id: `id-${i}`,
      type: imported[i]?.type as QuestionType,
      figure_source: question.figure_source ?? null,
    }),
  );

  it('is exported with the figures of its pack, so an import gives the same question', () => {
    const pack = buildLessonPack({
      ...oneTopic,
      title: 'Figures',
      summary: '',
      notes_md: '',
      lab_slug: null,
      assessments: [
        {
          kind: 'quiz',
          title: 'Quiz',
          time_limit_s: null,
          max_attempts: null,
          items: stored.map((question) => ({ question, marks: question.marks })),
        },
      ],
    });
    const bare = (qs: readonly { ref: string }[]) => qs.map((x) => ({ ...x, ref: '' }));
    expect(bare(packOf(pack.questions))).toEqual(bare(imported));
  });

  it('leaves out a field of the stored form that a pack does not have', () => {
    const [first] = stored;
    if (!first) throw new Error('no example');
    const figure_source = { ...(first.figure_source as object), note: 'not of a pack', ref: 'q9' };
    const [out] = buildLessonPack({
      ...oneTopic,
      title: 'Figures',
      summary: '',
      notes_md: '',
      lab_slug: null,
      assessments: [
        {
          kind: 'quiz',
          title: 'Quiz',
          time_limit_s: null,
          max_attempts: null,
          items: [{ question: { ...first, figure_source }, marks: first.marks }],
        },
      ],
    }).questions;
    expect(out).not.toHaveProperty('note');
    expect(out).toMatchObject({ ref: 'q1', ...(first.figure_source as object) });
  });

  it('keeps its answer key when an editor saves only other words, so the guard stays quiet', () => {
    for (const question of stored) {
      const check = checkQuestion(toFormValues(question));
      expect(check.ok && check.question.answer_key, question.stem_md).toEqual(question.answer_key);
    }
  });
});
