// Mock data for the gallery and the tests. Invented ids and names only.
import type { ExamPlan } from './examPlan';
import type {
  LessonPlacementRow,
  LessonProgressRow,
  SectionProgressRow,
  SubjectProgressRow,
  UnitTestProgressRow,
} from '@ig-skool/shared';
import { TRAINING_BOOK } from '@ig-skool/shared';
import type { LessonDetail } from './lesson';
import { buildOutline, type Outline, type OutlineSection } from './outline';

export const sampleId = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

const KID = sampleId(900);
const SUBJECT = sampleId(1);
const NUMBER = sampleId(10);
const ALGEBRA = sampleId(11);
const GEOMETRY = sampleId(12);

type LessonSeed = [
  id: number,
  section: string,
  sectionPos: number,
  title: string,
  pos: number,
  status: LessonProgressRow['status'],
  watched: number,
  position: number,
  grade: number | null,
  activity: string | null,
];

const SEEDS: LessonSeed[] = [
  [100, NUMBER, 1, 'Fractions and decimals', 1, 'completed', 100, 0, 92, '2026-12-01T17:10:00Z'],
  [101, NUMBER, 1, 'Percentages', 2, 'completed', 96, 0, 78, '2026-12-02T16:40:00Z'],
  [102, NUMBER, 1, 'Standard form', 3, 'completed', 100, 0, 85, '2026-12-03T18:05:00Z'],
  [103, NUMBER, 1, 'Ratio and proportion', 4, 'in_progress', 40, 192, null, '2026-12-06T18:20:00Z'],
  [104, NUMBER, 1, 'Upper and lower bounds', 5, 'not_started', 0, 0, null, null],
  [105, NUMBER, 1, 'Surds', 6, 'not_started', 0, 0, null, null],
  [110, ALGEBRA, 2, 'Expressions and terms', 1, 'completed', 100, 0, 88, '2026-11-28T16:00:00Z'],
  [111, ALGEBRA, 2, 'Expanding brackets', 2, 'in_progress', 20, 75, null, '2026-11-29T16:00:00Z'],
  [112, ALGEBRA, 2, 'Factorising', 3, 'not_started', 0, 0, null, null],
  [120, GEOMETRY, 3, 'Angles and parallel lines', 1, 'not_started', 0, 0, null, null],
  [121, GEOMETRY, 3, 'Area of a circle', 2, 'not_started', 0, 0, null, null],
];

export const sampleLessonRows: LessonProgressRow[] = SEEDS.map(
  ([id, section, sectionPos, title, pos, status, watched, position, grade, activity]) => ({
    kid_id: KID,
    subject_id: SUBJECT,
    subject_position: 1,
    section_id: section,
    section_position: sectionPos,
    lesson_id: sampleId(id),
    lesson_title: title,
    lesson_position: pos,
    watched_pct: watched,
    last_position_s: position,
    quiz_attempts_submitted: grade === null ? 0 : 2,
    best_quiz_pct: grade === null ? null : Math.min(100, grade + 5),
    exam_attempts_used: grade === null ? 0 : 1,
    exam_max_attempts: 2,
    best_exam_pct: grade,
    completed_at: status === 'completed' ? activity : null,
    last_activity_at: activity,
    status,
  }),
);

function section(id: string, title: string, pos: number): SectionProgressRow {
  const lessons = sampleLessonRows.filter((l) => l.section_id === id);
  const grades = lessons.map((l) => l.best_exam_pct).filter((g): g is number => g !== null);
  const done = lessons.filter((l) => l.status === 'completed').length;
  return {
    kid_id: KID,
    section_id: id,
    lessons_total: lessons.length,
    lessons_completed: done,
    completed_pct: (100 * done) / lessons.length,
    avg_best_exam_pct: grades.length ? grades.reduce((a, b) => a + b, 0) / grades.length : null,
    subject_id: SUBJECT,
    section_title: title,
    section_position: pos,
    last_activity_at: null,
    book: 'Learner 8',
  };
}

export const sampleSectionRows: SectionProgressRow[] = [
  section(NUMBER, 'Number', 1),
  section(ALGEBRA, 'Algebra', 2),
  section(GEOMETRY, 'Geometry', 3),
];

export const sampleSubjectRows: SubjectProgressRow[] = [
  {
    kid_id: KID,
    subject_id: SUBJECT,
    subject_slug: 'maths',
    subject_title: 'Mathematics',
    subject_position: 1,
    lessons_total: 11,
    lessons_completed: 4,
    completed_pct: 36.36,
    avg_best_exam_pct: 85.75,
    last_activity_at: null,
  },
];

/** The chapter exam of Number (W66c), in the state asked for. */
export function sampleUnitTestRow(
  state: Pick<UnitTestProgressRow, 'attempts_used' | 'best_pct' | 'status'> &
    Partial<Pick<UnitTestProgressRow, 'lessons_done' | 'lessons_total' | 'locked'>> = {
    attempts_used: 0,
    best_pct: null,
    status: 'not_started',
  },
): UnitTestProgressRow {
  return {
    kid_id: KID,
    subject_id: SUBJECT,
    subject_position: 1,
    section_id: NUMBER,
    section_position: 1,
    assessment_id: sampleId(600),
    title: 'Chapter 1: Number exam',
    time_limit_s: 2700,
    max_attempts: 2,
    last_attempt_at: null,
    lessons_done: 3,
    lessons_total: 3,
    locked: false,
    ...state,
  };
}

export function sampleOutline(
  open = true,
  unitTests: UnitTestProgressRow[] = [sampleUnitTestRow()],
  free: ReadonlySet<string> = new Set(),
): Outline {
  return buildOutline({
    subjects: sampleSubjectRows,
    sections: sampleSectionRows,
    lessons: sampleLessonRows,
    unitTests,
    open,
    free,
  });
}

export const sampleLesson: LessonDetail = {
  id: sampleId(103),
  title: 'Ratio and proportion',
  summary: 'Share an amount in a given ratio and solve direct proportion problems.',
  notesMd: [
    'A ratio compares two quantities of the same kind. The ratio $3 : 2$ means that for every 3 parts of the first there are 2 parts of the second.',
    'To share 40 in the ratio $3 : 2$, add the parts: $3 + 2 = 5$. One part is $40 \\div 5 = 8$, so the shares are 24 and 16.',
    'Two quantities are in direct proportion when their ratio stays the same: $y = kx$.',
  ].join('\n\n'),
  sectionId: NUMBER,
  labSlug: null,
  video: { status: 'ready', durationS: 520 },
  quiz: { id: sampleId(500), title: 'Ratio quiz', timeLimitS: null, maxAttempts: null },
  kind: 'lesson',
  completable: true,
  mistakes: [
    {
      wrong_md: 'Share 40 in the ratio $3 : 2$: $40 \\div 3$ and $40 \\div 2$.',
      why_md: 'Divide by the total number of parts, not by each part.',
      right_md: '$3 + 2 = 5$ parts, one part is $40 \\div 5 = 8$, so $24$ and $16$.',
    },
  ],
  recap: null,
  covers: [],
  watchedS: 208,
  watchedPct: 40,
  lastPositionS: 192,
  completedAt: null,
};

/** The lesson behind the gallery's lab tab: its title and summary match the bundled lab. */
export const sampleLabLesson: LessonDetail = {
  ...sampleLesson,
  title: 'Square roots and cube roots',
  summary:
    'Square and cube negative numbers, find square roots and cube roots, and estimate roots.',
  notesMd: [
    'A positive number has two square roots: $6^2 = 36$ and $(-6)^2 = 36$, so the square roots of 36 are $\\pm 6$.',
    'Cubing keeps the sign, so every number has one cube root: $\\sqrt[3]{-8} = -2$.',
  ].join('\n\n'),
  labSlug: 'y8-1-3-square-cube-roots',
  quiz: { id: sampleId(500), title: 'Roots quiz', timeLimitS: null, maxAttempts: null },
};

/** A one-topic lesson whose own video is not made yet, covered by a recap (docs/adr/0112). */
export const sampleComingLesson: LessonDetail = {
  ...sampleLesson,
  video: null,
  mistakes: [],
  recap: { id: sampleId(106), title: 'Recap: Number' },
};

/** A lesson whose notes are a revision card (docs/adr/0112): formula box and warning card. */
export const sampleCardLesson: LessonDetail = {
  ...sampleLesson,
  title: 'The area of a circle',
  summary: 'Find the area of a circle from its radius.',
  notesMd: [
    '## Remember',
    'The area of a circle is pi times the radius squared.',
    '',
    '$${A = \\pi r^2}$$',
    '',
    '## Key points',
    '- $r$ is the radius: half the diameter.',
    '- Square the radius first, then multiply by $\\pi$.',
    '- Area is in square units, such as ${\\text{cm}^2}$.',
    '',
    '## Example',
    'A circle has radius ${5\\text{ cm}}$: ${A = \\pi \\times 25 \\approx 78.5\\text{ cm}^2}$.',
    '',
    '## Watch out',
    'Halve the diameter before you square it: never square the diameter.',
  ].join('\n'),
};

/** A one-topic lesson with nothing in it yet, covered by a recap (docs/adr/0117). */
export const sampleSoonLesson: LessonDetail = {
  ...sampleLesson,
  title: 'Upper and lower bounds',
  summary: 'Find the bounds of a rounded number.',
  notesMd: '',
  labSlug: null,
  video: null,
  quiz: null,
  completable: false,
  mistakes: [],
  recap: { id: sampleId(106), title: 'Recap: Number' },
};

/** The same with no recap: the one way on is back to the chapter. */
export const sampleSoonLessonNoRecap: LessonDetail = { ...sampleSoonLesson, recap: null };

/** A recap item: an older video over several lessons (docs/adr/0112). */
export const sampleRecapLesson: LessonDetail = {
  ...sampleLesson,
  id: sampleId(106),
  title: 'Recap: Number',
  summary: 'A review of the lessons above.',
  kind: 'recap',
  quiz: null,
  completable: false,
  mistakes: [],
  covers: [100, 101, 102, 103].map((n) => ({
    id: sampleId(n),
    title: sampleLessonRows.find((l) => l.lesson_id === sampleId(n))?.lesson_title ?? '',
  })),
};

/** A recap item whose notes are a recap's card with no Key formulas: its Remember stays plain. */
export const sampleRecapCardLesson: LessonDetail = {
  ...sampleRecapLesson,
  notesMd: [
    '## Remember',
    '- **Factors:** numbers that divide exactly into a number.',
    '- **Multiples:** the numbers in its times table.',
    '- **Primes:** exactly two factors, 1 and the number itself.',
    '',
    '## Watch out',
    '1 is not a prime number: it has only one factor.',
  ].join('\n'),
};

/** Number as a chapter of Learner 8 with a recap item after its lessons and two lesson labs. */
export function sampleChapterOutline(open = true): Outline {
  const recapRow: LessonProgressRow = {
    ...sampleLessonRows[5]!,
    lesson_id: sampleId(106),
    lesson_title: 'Recap: Number',
    lesson_position: 7,
    status: 'not_started',
    watched_pct: 0,
    best_exam_pct: null,
    kind: 'recap',
    completable: false,
  };
  return buildOutline({
    subjects: sampleSubjectRows,
    sections: sampleSectionRows.map((row) => ({ ...row, book: 'Learner 8' })),
    lessons: [...sampleLessonRows, recapRow],
    unitTests: [sampleUnitTestRow()],
    open,
    labs: new Map([
      [sampleId(106), 'y8-1-3-square-cube-roots'],
      [sampleId(100), 'y8-1-3-square-cube-roots'],
      [sampleId(102), 'y8-1-4-indices'],
    ]),
    chapterLabs: [
      {
        sectionId: sampleId(10),
        title: 'Fractions and decimals',
        slug: 'y8-1-3-square-cube-roots',
      },
      { sectionId: sampleId(10), title: 'A lesson still hidden', slug: 'y8-1-1-0a-factors' },
      { sectionId: sampleId(10), title: 'Standard form', slug: 'y8-1-4-indices' },
    ],
    covers: [100, 101, 102, 103, 104, 105].map((n) => ({
      recapId: sampleId(106),
      lessonId: sampleId(n),
    })),
  });
}

/** A chapter of three lessons that all wait for a part, with two labs or none (docs/adr/0182). */
export function sampleComingSoonChapter(labs = true): OutlineSection {
  const id = sampleId(14);
  const titles = ['Independent events', 'Tree diagrams', 'Chance experiments'];
  const outline = buildOutline({
    subjects: sampleSubjectRows,
    sections: [
      {
        ...sampleSectionRows[0]!,
        section_id: id,
        section_title: 'Probability',
        section_position: 212,
        book: 'Learner 9',
        lessons_total: 0,
        lessons_completed: 0,
        completed_pct: 0,
        avg_best_exam_pct: null,
      },
    ],
    lessons: titles.map((title, i) => ({
      ...sampleLessonRows[5]!,
      section_id: id,
      lesson_id: sampleId(140 + i),
      lesson_title: title,
      lesson_position: i + 1,
      status: 'not_started',
      watched_pct: 0,
      best_quiz_pct: null,
      best_exam_pct: null,
      completable: false,
    })),
    open: true,
    chapterLabs: labs
      ? [
          { sectionId: id, title: titles[0]!, slug: 'y8-1-3-square-cube-roots' },
          { sectionId: id, title: titles[1]!, slug: 'y8-1-4-indices' },
        ]
      : [],
  });
  return outline.subjects[0]!.sections[0]!;
}

/** Units of the second book (W181): a lesson of each first-book unit is also shown here. */
const SECOND_BOOK = sampleId(13);
const samplePlacements: LessonPlacementRow[] = [
  { lesson_id: sampleId(103), section_id: SECOND_BOOK, position: 0 },
  { lesson_id: sampleId(111), section_id: SECOND_BOOK, position: 1 },
];

/** The outline of a year that follows two books: "Learner 8" and "Learner 9" (W181). */
export function sampleBooksOutline(): Outline {
  const placed = sampleLessonRows.filter((l) =>
    samplePlacements.some((p) => p.lesson_id === l.lesson_id),
  );
  const second: SectionProgressRow = {
    ...section(SECOND_BOOK, 'Expressions and formulae', 102),
    lessons_total: placed.length,
    lessons_completed: 0,
    completed_pct: 0,
    avg_best_exam_pct: null,
    book: 'Learner 9',
  };
  return buildOutline({
    subjects: sampleSubjectRows,
    sections: [...sampleSectionRows.map((row) => ({ ...row, book: 'Learner 8' })), second],
    lessons: sampleLessonRows,
    placements: samplePlacements,
    unitTests: [sampleUnitTestRow()],
    open: true,
  });
}

/** Lessons with nothing in them yet (docs/adr/0117): two in Number, one in Algebra, all of Geometry. */
export const SAMPLE_SOON = [104, 105, 112, 120, 121].map(sampleId);

/**
 * Every lesson shown, some coming soon (docs/adr/0117): the server counts only the lessons with
 * something to complete, so Number reads 3 of 4 done, 4 of 6 ready and Geometry is coming soon.
 */
export function sampleSoonOutline(): Outline {
  const soon = new Set(SAMPLE_SOON);
  const sections = sampleSectionRows.map((row) => {
    const ready = sampleLessonRows.filter(
      (l) => l.section_id === row.section_id && !soon.has(l.lesson_id),
    );
    const done = ready.filter((l) => l.status === 'completed').length;
    return {
      ...row,
      book: 'Learner 8',
      lessons_total: ready.length,
      lessons_completed: done,
      completed_pct: ready.length === 0 ? 0 : (100 * done) / ready.length,
    };
  });
  return buildOutline({
    subjects: sampleSubjectRows,
    sections,
    lessons: sampleLessonRows.map((l) => ({
      ...l,
      kind: 'lesson' as const,
      completable: !soon.has(l.lesson_id),
    })),
    open: true,
  });
}

/**
 * The test project's shape on 21 Dec (docs/adr/0118): two subjects both titled "Mathematics".
 * Year 7 holds Learner 7 and an old demo unit "Number" with no book at chapter 1's position;
 * Year 8 holds Learner 8 and Learner 9. The Learn page shows Learner 7, 8 and 9, each once.
 */
export function sampleThreeBooksOutline(): Outline {
  const YEAR7 = sampleId(2);
  const y7 = (n: number, id: number, title: string, book: string | null): SectionProgressRow => ({
    ...section(sampleId(id), title, n),
    subject_id: YEAR7,
    lessons_total: 1,
    lessons_completed: 0,
    completed_pct: 0,
    avg_best_exam_pct: null,
    book,
  });
  const year7Lessons: LessonProgressRow[] = [
    [30, 'Integers', 'Adding and subtracting integers'],
    [31, 'Expressions, formulae and equations', 'Constructing expressions'],
    [32, 'Number', 'Fractions, decimals and percentages'],
  ].map(([n, , title], i) => ({
    ...sampleLessonRows[5]!,
    subject_id: YEAR7,
    subject_position: 0,
    section_id: sampleId(Number(n)),
    section_position: i === 1 ? 2 : 1,
    lesson_id: sampleId(Number(n) + 100),
    lesson_title: String(title),
    lesson_position: 1,
  }));
  const learner9: SectionProgressRow = {
    ...section(SECOND_BOOK, 'Expressions and formulae', 102),
    lessons_total: 2,
    lessons_completed: 0,
    completed_pct: 0,
    avg_best_exam_pct: null,
    book: 'Learner 9',
  };
  return buildOutline({
    subjects: [
      {
        ...sampleSubjectRows[0]!,
        subject_id: YEAR7,
        subject_slug: 'mathematics',
        subject_position: 0,
      },
      sampleSubjectRows[0]!,
    ],
    sections: [
      y7(1, 30, 'Integers', 'Learner 7'),
      ...sampleSectionRows,
      y7(1, 32, 'Number', null),
      y7(2, 31, 'Expressions, formulae and equations', 'Learner 7'),
      learner9,
    ],
    lessons: [...sampleLessonRows, ...year7Lessons],
    placements: samplePlacements,
    open: true,
  });
}

/**
 * Learner 9 with an important chapter that has an important lesson, and three training exams: one
 * done, one tried and one new (docs/adr/0183).
 */
export function sampleTrainingOutline(open = true): Outline {
  const chapter = (id: number, position: number, title: string, book: string) => ({
    ...sampleSectionRows[0]!,
    section_id: sampleId(id),
    section_position: position,
    section_title: title,
    book,
    lessons_total: 0,
    lessons_completed: 0,
    completed_pct: 0,
    avg_best_exam_pct: null,
  });
  const training = (n: number) => ({
    ...chapter(50 + n, 200 + n, `${TRAINING_BOOK} ${n}`, TRAINING_BOOK),
  });
  const exam = (
    n: number,
    state: Pick<UnitTestProgressRow, 'attempts_used' | 'best_pct' | 'status'>,
  ) => ({
    ...sampleUnitTestRow({ ...state, lessons_done: 0, lessons_total: 0 }),
    section_id: sampleId(50 + n),
    section_position: 200 + n,
    assessment_id: sampleId(650 + n),
    title: `${TRAINING_BOOK} ${n}`,
  });
  const titles = ['Simultaneous equations', 'Multiplying by a negative'];
  return buildOutline({
    subjects: sampleSubjectRows,
    sections: [
      { ...chapter(41, 104, 'Equations and inequalities', 'Learner 9'), lessons_total: 2 },
      chapter(42, 106, 'Statistical investigations', 'Learner 9'),
      ...[1, 2, 3].map(training),
    ],
    lessons: titles.map((lesson_title, i) => ({
      ...sampleLessonRows[0]!,
      lesson_id: sampleId(410 + i),
      lesson_title,
      lesson_position: i,
      section_id: sampleId(41),
      section_position: 104,
    })),
    unitTests: [
      exam(1, { attempts_used: 1, best_pct: 82.5, status: 'done' }),
      exam(2, { attempts_used: 1, best_pct: null, status: 'tried' }),
      exam(3, { attempts_used: 0, best_pct: null, status: 'not_started' }),
    ],
    open,
  });
}

/** Six weeks before an exam. */
export const sampleExamPlan: ExamPlan = {
  book: 'Learner 8',
  daysLeft: 42,
  lessonsLeft: 60,
  perDay: 2,
  today: sampleOutline()
    .books.flatMap((b) => b.sections.flatMap((s) => s.lessons))
    .filter((l) => l.kind === 'lesson' && l.completedAt === null)
    .slice(0, 2),
  doneToday: 0,
  tight: false,
};
