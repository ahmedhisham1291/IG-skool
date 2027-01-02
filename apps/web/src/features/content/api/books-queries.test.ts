// E-14: the content reads carry each unit's book and the other units a lesson is shown in
// (lesson_placements, docs/adr/0108); a year without books reads as before.

import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

let row: unknown = null;
let rows: unknown[] = [];
const chain = {
  select: () => chain,
  eq: () => chain,
  // listSubjects orders by position, then by age: the second call ends its chain.
  order: (column: string): unknown =>
    column === 'created_at' ? Promise.resolve({ data: rows, error: null }) : chain,
  maybeSingle: async () => ({ data: row, error: null }),
};
const rpc = vi.fn(async (name: string, args: { p_section: string }) => ({
  data: name === 'section_exam_is_live' && args.p_section === 'seen',
  error: null,
}));
vi.mock('@/lib/supabase/server', () => ({
  createSupabaseServerClient: async () => ({ from: () => chain, rpc }),
}));

const { getLesson, getSubjectTree, listSubjects } = await import('./queries');

const lesson = (id: string, position: number, placedIn: string[] = []) => ({
  id,
  title: `Lesson ${id}`,
  position,
  status: 'published',
  updated_at: '2026-12-19T10:00:00Z',
  lesson_videos: null,
  withdrawn_reason: null as string | null,
  withdrawn_on: null as string | null,
  lesson_placements: placedIn.map((section_id) => ({ section_id })),
});
const unit = (
  id: string,
  title: string,
  book: string | null,
  position: number,
  lessons: ReturnType<typeof lesson>[] = [],
) => ({
  id,
  title,
  book,
  position,
  published: true,
  lessons,
  assessments: [],
});
const subject = (sections: unknown[]) => ({
  id: 'subject',
  slug: 'maths-8',
  title: 'Mathematics',
  school_year: 8,
  published: true,
  sections,
});

describe('listSubjects', () => {
  it("brings each subject's books in the order the apps show them, with their counts", async () => {
    rows = [
      subject([
        unit('l9-fractions', 'Fractions', 'Level 9', 100, [lesson('a', 1)]),
        unit('l8-graphs', 'Graphs', 'Level 8', 2),
        unit('l8-fractions', 'Fractions', 'Level 8', 1, [lesson('b', 1), lesson('c', 2)]),
      ]),
      subject([unit('number', 'Number', null, 1, [lesson('d', 1)])]),
    ];
    const [books, plain] = await listSubjects();
    expect(books).toMatchObject({ sectionCount: 3, lessonCount: 3 });
    expect(books?.books).toEqual([
      { title: 'Level 8', sectionCount: 2, lessonCount: 2 },
      { title: 'Level 9', sectionCount: 1, lessonCount: 1 },
    ]);
    expect(plain).toMatchObject({ sectionCount: 1, lessonCount: 1, books: [] });
  });

  it('does not count a withdrawn lesson, which the tree still lists with its reason', async () => {
    const reason = 'Learner 8, 7.6, page 160';
    const gone = { ...lesson('c', 2), withdrawn_reason: reason, withdrawn_on: '2026-12-26' };
    const one = subject([unit('f', 'Fractions', 'Level 8', 1, [lesson('b', 1), gone])]);
    rows = [one];
    row = one;
    const [counted] = await listSubjects();
    expect(counted?.lessonCount).toBe(1);
    expect(counted?.books[0]?.lessonCount).toBe(1);
    const tree = await getSubjectTree('subject');
    expect(tree?.books[0]?.lessonCount).toBe(1);
    expect(tree?.sections[0]?.lessons.map((l) => l.withdrawn)).toEqual([
      null,
      { reason, date: '2026-12-26' },
    ]);
  });
});

describe('getSubjectTree', () => {
  it("brings each unit's book and each lesson's other units, a book's units together", async () => {
    row = subject([
      // Stored out of book order: the tree still shows a book's units together.
      unit('l9-fractions', 'Fractions', 'Level 9', 100),
      unit('l8-graphs', 'Graphs', 'Level 8', 2),
      { ...unit('l9-graphs', 'Graphs', 'Level 9', 101), published: false },
      {
        ...unit('l8-fractions', 'Fractions', 'Level 8', 1),
        lessons: [lesson('a', 1, ['l9-fractions', 'l9-graphs']), lesson('b', 2)],
      },
      { ...unit('l8-late', 'Ratio', 'Level 8', 150) },
    ]);
    const tree = await getSubjectTree('subject');
    expect(tree?.sections.map((s) => [s.book, s.title])).toEqual([
      ['Level 8', 'Fractions'],
      ['Level 8', 'Graphs'],
      ['Level 8', 'Ratio'],
      ['Level 9', 'Fractions'],
      ['Level 9', 'Graphs'],
    ]);
    expect(tree?.books.map((b) => [b.title, b.sectionCount])).toEqual([
      ['Level 8', 3],
      ['Level 9', 2],
    ]);
    const [placed, plain] = tree?.sections[0]?.lessons ?? [];
    expect(placed?.alsoIn).toEqual([
      { id: 'l9-fractions', title: 'Fractions', book: 'Level 9', published: true },
      { id: 'l9-graphs', title: 'Graphs', book: 'Level 9', published: false },
    ]);
    expect(plain?.alsoIn).toEqual([]);
  });

  it('keeps a year without books in its stored order, with no books and no other units', async () => {
    row = subject([
      unit('algebra', 'Algebra', null, 2),
      { ...unit('number', 'Number', null, 1), lessons: [lesson('c', 1)] },
    ]);
    const tree = await getSubjectTree('subject');
    expect(tree?.sections.map((s) => [s.book, s.title])).toEqual([
      [null, 'Number'],
      [null, 'Algebra'],
    ]);
    expect(tree?.sections[0]?.lessons[0]?.alsoIn).toEqual([]);
  });
});

describe('what kids do not see (docs/adr/0137)', () => {
  const exam = (published: boolean) => ({
    id: 'exam',
    title: 'End-of-unit test',
    kind: 'exam',
    lesson_id: null,
    published,
    withdrawn_reason: null,
    withdrawn_on: null,
    assessment_questions: [],
  });
  const withExam = (id: string, sectionPublished: boolean, examPublished: boolean) => ({
    ...unit(id, id, null, 1),
    published: sectionPublished,
    assessments: [exam(examPublished)],
  });

  it('asks the server which published exams are not shown, and only about those', async () => {
    rpc.mockClear();
    row = subject([
      withExam('seen', true, true),
      withExam('unseen', true, true),
      withExam('draft-exam', true, false),
      withExam('hidden-section', false, true),
    ]);
    const tree = await getSubjectTree('subject');
    expect(tree?.sections.map((s) => [s.id, s.unitTest?.hidden])).toEqual([
      ['seen', false],
      ['unseen', true],
      ['draft-exam', false],
      ['hidden-section', false],
    ]);
    expect(rpc.mock.calls.map(([, args]) => args.p_section)).toEqual(['seen', 'unseen']);
  });
});

describe('a lesson coming soon (docs/adr/0117)', () => {
  const rowOf = (over: Record<string, unknown>) => ({
    ...lesson('a', 1),
    kind: 'lesson',
    completable: false,
    ...over,
  });
  // completable is false for every draft since docs/adr/0137, so it cannot answer this alone.
  it.each([
    ['a complete draft', { status: 'draft', missing_parts: [] }, false],
    ['a draft that misses its lab', { status: 'draft', missing_parts: ['lab'] }, false],
    [
      'a draft with a quiz and no video',
      { status: 'draft', missing_parts: [], lesson_videos: null },
      false,
    ],
    [
      'an empty draft',
      { status: 'draft', missing_parts: ['quiz', 'lab'], lesson_videos: null },
      true,
    ],
    [
      'a draft with a video only',
      { status: 'draft', missing_parts: ['quiz'], lesson_videos: { status: 'ready' } },
      false,
    ],
    ['an empty recap item', { kind: 'recap', missing_parts: ['video', 'lab'] }, false],
    ['nothing to complete, the rule off', { missing_parts: null }, true],
    ['something to complete, the rule off', { missing_parts: null, completable: true }, false],
  ])('%s', async (_name, over, comingSoon) => {
    row = subject([{ ...unit('u', 'Unit', null, 1), lessons: [rowOf(over)] }]);
    const tree = await getSubjectTree('subject');
    expect(tree?.sections[0]?.lessons[0]?.comingSoon).toBe(comingSoon);
  });
});

describe('getLesson', () => {
  const lessonRow = (placements: unknown[], book: string | null) => ({
    id: 'a',
    title: 'Adding fractions',
    summary: '',
    notes_md: '',
    kind: 'recap',
    lab_slug: null,
    status: 'published',
    published_at: null,
    updated_at: '2026-12-19T10:00:00Z',
    sections: {
      id: 'home',
      title: 'Fractions',
      book,
      published: true,
      subjects: { id: 'subject', title: 'Mathematics', published: true },
    },
    lesson_placements: placements,
    lesson_videos: null,
  });

  it("brings its home unit's book and the other units it is shown in", async () => {
    row = lessonRow(
      [
        {
          sections: {
            id: 'l9-graphs',
            title: 'Graphs',
            book: 'Level 9',
            position: 101,
            published: false,
          },
        },
        {
          sections: {
            id: 'l9-fractions',
            title: 'Fractions',
            book: 'Level 9',
            position: 100,
            published: true,
          },
        },
      ],
      'Level 8',
    );
    const detail = await getLesson('a');
    expect(detail?.kind).toBe('recap');
    expect(detail?.section).toEqual({ id: 'home', title: 'Fractions', book: 'Level 8' });
    expect(detail?.alsoIn).toEqual([
      { id: 'l9-fractions', title: 'Fractions', book: 'Level 9', published: true },
      { id: 'l9-graphs', title: 'Graphs', book: 'Level 9', published: false },
    ]);
  });

  it('brings what the lesson misses, and nothing while the rule is off', async () => {
    row = { ...lessonRow([], null), missing_parts: ['lab'] };
    expect((await getLesson('a'))?.missingParts).toEqual(['lab']);
    row = { ...lessonRow([], null), missing_parts: null };
    expect((await getLesson('a'))?.missingParts).toEqual([]);
  });

  it('reads a lesson of a year without books as before', async () => {
    row = lessonRow([], null);
    const detail = await getLesson('a');
    expect(detail?.section).toEqual({ id: 'home', title: 'Fractions', book: null });
    expect(detail?.alsoIn).toEqual([]);
  });
});
