// Mock data for the gallery and the tests. Made-up names and ids; nothing here is real.
import type {
  AttemptHistoryRow,
  GuardianConsent,
  KidConsent,
  KidSummaryRow,
  LessonProgressRow,
  SectionProgressRow,
  UnitTestProgressRow,
} from '@ig-skool/shared';

/** A made-up consent text; the real words are the `consent.guardian` setting. */
export const sampleConsent: GuardianConsent = {
  version: '2026-12-13',
  text: 'Sample words: we keep your child’s first name and a username you choose.\n\nSample words: we keep their progress so you can follow it.\n\nI am this child’s parent or legal guardian, and I agree to the above.',
};

/** The same words, recorded by an administrator for the parent. */
export const sampleKidConsent: KidConsent = {
  version: sampleConsent.version,
  words: sampleConsent.text,
  accepted_at: '2026-12-05T09:30:00Z',
  recorded_by_admin: true,
};

export const SAMPLE_NOW = new Date('2026-12-06T16:00:00Z');

const SUBJECT = '00000000-0000-4000-8000-000000000001';
export const SAMPLE_KID_ID = '00000000-0000-4000-8000-0000000000a1';
const KID_2 = '00000000-0000-4000-8000-0000000000a2';
const SECTION = (n: number) => `00000000-0000-4000-8000-0000000001${String(n).padStart(2, '0')}`;
const LESSON = (n: number) => `00000000-0000-4000-8000-0000000002${String(n).padStart(2, '0')}`;
const ATTEMPT = (n: number) => `00000000-0000-4000-8000-0000000003${String(n).padStart(2, '0')}`;
const ASSESSMENT = (n: number) => `00000000-0000-4000-8000-0000000004${String(n).padStart(2, '0')}`;

export const sampleKids: KidSummaryRow[] = [
  {
    kid_id: SAMPLE_KID_ID,
    username: 'laila.h',
    display_name: 'Laila',
    lessons_total: 27,
    lessons_completed: 9,
    completed_pct: 33.33,
    avg_best_exam_pct: 86.4,
    last_activity_at: '2026-12-06T14:12:00Z',
  },
  {
    kid_id: KID_2,
    username: 'omar.h',
    display_name: 'Omar',
    lessons_total: 27,
    lessons_completed: 3,
    completed_pct: 11.11,
    avg_best_exam_pct: 72,
    last_activity_at: '2026-12-02T18:40:00Z',
  },
];

export const sampleNewKid: KidSummaryRow = {
  kid_id: '00000000-0000-4000-8000-0000000000a3',
  username: 'nour.h',
  display_name: 'Nour',
  lessons_total: 27,
  lessons_completed: 0,
  completed_pct: 0,
  avg_best_exam_pct: null,
  last_activity_at: null,
};

function section(n: number, title: string, done: number, total: number, avg: number | null) {
  return {
    kid_id: SAMPLE_KID_ID,
    section_id: SECTION(n),
    lessons_total: total,
    lessons_completed: done,
    completed_pct: total === 0 ? 0 : (done / total) * 100,
    avg_best_exam_pct: avg,
    subject_id: SUBJECT,
    section_title: title,
    section_position: n,
    last_activity_at: null,
    book: 'Level 8',
  } satisfies SectionProgressRow;
}

export const sampleSections: SectionProgressRow[] = [
  section(1, 'Number', 7, 12, 88.5),
  section(2, 'Algebra', 2, 9, 79),
  section(3, 'Geometry', 0, 6, null),
];

/**
 * The parent's page of the store pictures: the lessons open on 2 January 2027.
 * Level 9 Chapter 15 is finished (five lessons), with its exam: the average grade comes from it.
 */
export const storeKid: KidSummaryRow = {
  ...sampleKids[0]!,
  lessons_total: 39,
  lessons_completed: 5,
  completed_pct: 12.82,
  avg_best_exam_pct: 88,
};

export const storeSections: SectionProgressRow[] = [
  { ...section(30, 'Shapes, area and volume', 0, 1, null), book: 'Level 7' },
  section(31, 'Interpreting and discussing results', 0, 26, null),
  {
    ...section(32, 'Interpreting and discussing results', 5, 12, 88),
    section_position: 115,
    book: 'Level 9',
  },
];

export const SAMPLE_SECTION_ID = SECTION(1);

const YEAR7 = '00000000-0000-4000-8000-000000000702';
function bookUnit(n: number, book: string | null, position: number, title: string) {
  return {
    ...section(700 + n, title, 0, 1, null),
    // Year 7 is a subject of its own; Year 8 holds Level 8 and Level 9.
    subject_id: book === 'Level 8' || book === 'Level 9' ? SUBJECT : YEAR7,
    section_position: position,
    book,
  } satisfies SectionProgressRow;
}

/**
 * The test project's shape (docs/adr/0118), as kid_section_progress orders it by position across
 * two subjects: the books arrive interleaved, with an old unit without a book at chapter 1's place.
 */
export const sampleThreeBookSections: SectionProgressRow[] = [
  bookUnit(1, 'Level 7', 1, 'Integers'),
  bookUnit(2, 'Level 8', 1, 'Integers'),
  bookUnit(3, null, 1, 'Number'),
  bookUnit(4, 'Level 7', 2, 'Expressions, formulae and equations'),
  bookUnit(5, 'Level 8', 2, 'Expressions, formulae and equations'),
  bookUnit(6, 'Level 9', 101, 'Number and calculation'),
];

function lesson(
  n: number,
  title: string,
  status: LessonProgressRow['status'],
  watched: number,
  grade: number | null,
  completedAt: string | null,
): LessonProgressRow {
  return {
    kid_id: SAMPLE_KID_ID,
    subject_id: SUBJECT,
    subject_position: 1,
    section_id: SECTION(1),
    section_position: 1,
    lesson_id: LESSON(n),
    lesson_title: title,
    lesson_position: n,
    watched_pct: watched,
    last_position_s: 0,
    quiz_attempts_submitted: grade === null ? 0 : 2,
    best_quiz_pct: grade,
    exam_attempts_used: 0,
    exam_max_attempts: null,
    best_exam_pct: null,
    completed_at: completedAt,
    last_activity_at: completedAt,
    status,
  };
}

export const sampleLessons: LessonProgressRow[] = [
  lesson(1, 'Types of number', 'completed', 100, 92, '2026-11-28T17:00:00Z'),
  lesson(2, 'Fractions and decimals', 'completed', 96, 85, '2026-12-01T17:30:00Z'),
  lesson(3, 'Percentages', 'completed', 100, 88.5, '2026-12-04T16:10:00Z'),
  lesson(4, 'Standard form', 'in_progress', 40, null, null),
  lesson(5, 'Bounds and accuracy', 'not_started', 0, null, null),
];

/** The same chapter with its last two lessons coming soon, as their rows say (docs/adr/0117). */
export const sampleSoonLessons: LessonProgressRow[] = sampleLessons.map((l, i) =>
  i < 3 ? l : { ...l, kind: 'lesson', completable: false },
);

function attempt(
  n: number,
  title: string,
  kind: AttemptHistoryRow['kind'],
  status: AttemptHistoryRow['status'],
  percent: number | null,
  at: string,
  attemptNumber = 1,
): AttemptHistoryRow {
  return {
    attempt_id: ATTEMPT(n),
    kid_id: SAMPLE_KID_ID,
    assessment_id: ASSESSMENT(n),
    kind,
    assessment_title: title,
    lesson_id: LESSON(n),
    lesson_title: title,
    section_id: SECTION(1),
    subject_id: SUBJECT,
    status,
    attempt_number: attemptNumber,
    max_attempts: kind === 'exam' ? 2 : null,
    started_at: at,
    deadline_at: null,
    submitted_at: status === 'submitted' ? at : null,
    score: percent,
    max_score: percent === null ? null : 100,
    percent,
    counts_for_grade: status === 'submitted',
  };
}

export const sampleAttempts: AttemptHistoryRow[] = [
  attempt(1, 'Percentages', 'exam', 'submitted', 88.5, '2026-12-04T16:10:00Z'),
  attempt(2, 'Percentages', 'quiz', 'submitted', 75, '2026-12-04T15:40:00Z'),
  attempt(3, 'Fractions and decimals', 'exam', 'expired', null, '2026-11-30T17:00:00Z'),
  attempt(4, 'Fractions and decimals', 'exam', 'submitted', 85, '2026-12-01T17:30:00Z', 2),
  attempt(5, 'Standard form', 'quiz', 'in_progress', null, '2026-12-06T14:12:00Z'),
];

/** A made-up code for the gallery: not a code anyone could use. */
export const SAMPLE_CODE = '48207153';

/** Laila's chapter exam of Number (W66c): one attempt used, best 72.5%. */
export const sampleUnitTest: UnitTestProgressRow = {
  kid_id: sampleLessons[0]!.kid_id,
  subject_id: sampleLessons[0]!.subject_id,
  subject_position: 1,
  section_id: sampleLessons[0]!.section_id,
  section_position: 1,
  assessment_id: '00000000-0000-4000-8000-000000000600',
  title: 'Chapter 1: Number exam',
  time_limit_s: 2700,
  max_attempts: 2,
  attempts_used: 1,
  best_pct: 72.5,
  last_attempt_at: null,
  status: 'done',
  lessons_done: 3,
  lessons_total: 3,
  locked: false,
};
