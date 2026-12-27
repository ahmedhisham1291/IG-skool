// The Learn tab and a lesson for the store pictures (docs/store/app-store-checklist.md, section 9):
// the chapters and lessons that are published and complete on 27 December 2026, with an invented
// student's progress. Correct them here when the pictures are taken again.
import type { LessonProgressRow, SectionProgressRow, SubjectProgressRow } from '@ig-skool/shared';
import type { LessonDetail } from './lesson';
import { buildOutline, type Outline } from './outline';
import {
  sampleId,
  sampleLesson,
  sampleLessonRows,
  sampleSubjectRows,
  sampleUnitTestRow,
} from './samples';

const YEAR_7 = sampleId(2);
const YEAR_8 = sampleId(1);

interface Chapter {
  book: string;
  subject: string;
  position: number;
  title: string;
  lessons?: string[];
  recaps?: string[];
}

const CHAPTERS: Chapter[] = [
  {
    book: 'Learner 7',
    subject: YEAR_7,
    position: 15,
    title: 'Shapes, area and volume',
    lessons: ['Perimeter'],
  },
  {
    book: 'Learner 8',
    subject: YEAR_8,
    position: 1,
    title: 'Integers',
    recaps: [
      'Factors, multiples and primes',
      'Multiplying and dividing integers',
      'Square roots and cube roots',
      'Indices',
    ],
  },
  {
    book: 'Learner 8',
    subject: YEAR_8,
    position: 2,
    title: 'Expressions, formulae and equations',
    lessons: ['Solving equations'],
    recaps: ['Inequalities'],
  },
  {
    book: 'Learner 8',
    subject: YEAR_8,
    position: 4,
    title: 'Decimals',
    lessons: ['Multiplying decimals'],
  },
  {
    book: 'Learner 8',
    subject: YEAR_8,
    position: 5,
    title: 'Angles and constructions',
    recaps: ['Constructions'],
  },
  {
    book: 'Learner 8',
    subject: YEAR_8,
    position: 8,
    title: 'Shapes and symmetry',
    recaps: ['Quadrilaterals and polygons', 'The circumference of a circle'],
  },
  {
    book: 'Learner 8',
    subject: YEAR_8,
    position: 12,
    title: 'Ratio and proportion',
    lessons: ['Simplifying ratios'],
  },
  {
    book: 'Learner 8',
    subject: YEAR_8,
    position: 13,
    title: 'Probability',
    lessons: ['Complementary events'],
  },
  {
    book: 'Learner 8',
    subject: YEAR_8,
    position: 15,
    title: 'Distance, area and volume',
    lessons: ['Area of a parallelogram'],
  },
  {
    book: 'Learner 8',
    subject: YEAR_8,
    position: 16,
    title: 'Interpreting and discussing results',
    lessons: [
      'Frequency diagrams: counted data',
      'Frequency diagrams: measured data',
      'Time series graphs: draw and read',
      'Time series graphs: compare and estimate',
      'Stem-and-leaf diagrams: build and read',
      'Stem-and-leaf diagrams: the best average',
      'Comparing pie charts',
      'Choosing a chart: comparing and sharing',
      'Misleading graphs',
      'Choosing a chart: change, links and groups',
      'Comparing with averages and range',
    ],
  },
  {
    book: 'Learner 9',
    subject: YEAR_8,
    position: 107,
    title: 'Shapes and measurements',
    lessons: ['The area of a circle'],
  },
  {
    book: 'Learner 9',
    subject: YEAR_8,
    position: 115,
    title: 'Interpreting and discussing results',
    lessons: [
      'Frequency polygons',
      'Scatter graphs',
      'Back-to-back stem-and-leaf diagrams',
      'Statistics for grouped data',
      'Comparing two sets of data',
    ],
  },
];

const NEXT = 'Frequency diagrams: counted data';
/** The grades of the lessons the invented student has finished. */
const GRADES: Record<string, number> = {
  'Solving equations': 90,
  'Multiplying decimals': 80,
  'Simplifying ratios': 100,
  'Area of a parallelogram': 85,
};

const chapterId = (index: number) => sampleId(3000 + index);

function lessonRow(chapter: Chapter, index: number, title: string, n: number): LessonProgressRow {
  const grade = GRADES[title] ?? null;
  const current = title === NEXT;
  return {
    ...sampleLessonRows[5]!,
    subject_id: chapter.subject,
    subject_position: chapter.subject === YEAR_7 ? 0 : 1,
    section_id: chapterId(index),
    section_position: chapter.position,
    lesson_id: sampleId(4000 + 100 * index + n),
    lesson_title: title,
    lesson_position: n,
    status: grade !== null ? 'completed' : current ? 'in_progress' : 'not_started',
    watched_pct: grade !== null ? 100 : current ? 66 : 0,
    last_position_s: current ? 285 : 0,
    quiz_attempts_submitted: grade === null ? 0 : 1,
    best_quiz_pct: grade,
    completed_at: grade === null ? null : '2026-12-22T16:00:00Z',
    last_activity_at: current
      ? '2026-12-26T17:00:00Z'
      : grade === null
        ? null
        : '2026-12-22T16:00:00Z',
  };
}

function sectionRow(chapter: Chapter, index: number): SectionProgressRow {
  const titles = chapter.lessons ?? [];
  const done = titles.filter((title) => title in GRADES).length;
  return {
    kid_id: sampleLessonRows[0]!.kid_id,
    section_id: chapterId(index),
    lessons_total: titles.length,
    lessons_completed: done,
    completed_pct: titles.length === 0 ? 0 : (100 * done) / titles.length,
    avg_best_exam_pct: null,
    subject_id: chapter.subject,
    section_title: chapter.title,
    section_position: chapter.position,
    last_activity_at: null,
    book: chapter.book,
  };
}

export const STORE_LESSON_CHAPTER = chapterId(
  CHAPTERS.findIndex((chapter) => chapter.lessons?.includes(NEXT)),
);

export function storeOutline(): Outline {
  const subject = (id: string, slug: string, position: number): SubjectProgressRow => ({
    ...sampleSubjectRows[0]!,
    subject_id: id,
    subject_slug: slug,
    subject_position: position,
  });
  return buildOutline({
    subjects: [subject(YEAR_7, 'maths-7', 0), subject(YEAR_8, 'maths', 1)],
    sections: CHAPTERS.map(sectionRow),
    lessons: CHAPTERS.flatMap((chapter, index) => {
      const lessons = (chapter.lessons ?? []).map((title, i) =>
        lessonRow(chapter, index, title, i + 1),
      );
      const recaps = (chapter.recaps ?? []).map((title, i): LessonProgressRow => ({
        ...lessonRow(chapter, index, `Recap: ${title}`, lessons.length + i + 1),
        kind: 'recap',
        completable: false,
      }));
      return [...lessons, ...recaps];
    }),
    unitTests: [
      {
        ...sampleUnitTestRow({
          attempts_used: 0,
          best_pct: null,
          status: 'not_started',
          lessons_done: 0,
          lessons_total: 11,
          locked: true,
        }),
        section_id: STORE_LESSON_CHAPTER,
        section_position: 16,
        title: 'Chapter 16: Interpreting and discussing results exam',
      },
    ],
    open: true,
  });
}

/** The lesson as its pack has it (content/year-8/16-…/16-1-0a-frequency-diagrams/pack.json). */
export const storeLesson: LessonDetail = {
  ...sampleLesson,
  title: NEXT,
  summary: 'Group counted data in equal classes, then draw and read its frequency diagram.',
  notesMd: [
    '## Remember',
    'A **frequency diagram** shows how often values occur. The height of each bar is the **frequency** of its class: how many values are in it.',
    '',
    '## Key points',
    '- Group the values in equal class intervals.',
    '- Every value goes in exactly one class.',
    '- Counted data is **discrete**: the bars have the same width, with equal gaps.',
    '- Give a title and label both axes.',
    '',
    '## Example',
    'Pencils lost: $0$ to $4$: $5$ students, $5$ to $9$: $9$ students, $10$ to $14$: $4$ students.',
    '',
    'Ten goes in $10$ to $14$. Total: ${5 + 9 + 4 = 18}$ students.',
    '',
    '## Watch out',
    'The classes $0$ to $5$ and $5$ to $10$ share the number $5$. It would be counted twice.',
  ].join('\n'),
  labSlug: 'y8-16-1-0a-frequency-diagrams',
  video: { status: 'ready', durationS: 435 },
  watchedS: 287,
  watchedPct: 66,
  lastPositionS: 285,
};
