// An invented family for the gallery and the tests. No real people.
import type {
  AttemptHistoryRow,
  KidConsent,
  LessonProgressRow,
  SectionProgressRow,
} from '@ig-skool/shared';

import { childBooks } from './progress';
import type { ChildDetail, ChildSummary, SubjectSummary } from './types';

export const mockId = (n: number) => `7b0c0000-0000-4000-8000-${String(n).padStart(12, '0')}`;

const OMAR = mockId(1);
const LAILA = mockId(2);
const SUBJECT = mockId(10);

export function mockSubject(over: Partial<SubjectSummary> = {}): SubjectSummary {
  return {
    kid_id: OMAR,
    subject_id: SUBJECT,
    subject_slug: 'maths',
    subject_title: 'Mathematics',
    school_year: 9,
    subject_position: 1,
    lessons_total: 48,
    lessons_completed: 31,
    completed_pct: 64.58,
    avg_best_exam_pct: 82.4,
    last_activity_at: '2026-12-20T15:20:00Z',
    ...over,
  };
}

export const mockFamily: ChildSummary[] = [
  {
    id: OMAR,
    name: 'Omar',
    username: 'omar_k',
    schoolYear: 9,
    subjects: [
      mockSubject({
        subject_id: mockId(11),
        school_year: 8,
        lessons_total: 52,
        lessons_completed: 52,
        completed_pct: 100,
        avg_best_exam_pct: 88,
      }),
      mockSubject(),
    ],
  },
  {
    id: LAILA,
    name: 'Laila',
    username: 'laila_k',
    schoolYear: 7,
    subjects: [
      mockSubject({
        kid_id: LAILA,
        school_year: 8,
        lessons_total: 40,
        lessons_completed: 3,
        completed_pct: 7.5,
        avg_best_exam_pct: null,
        last_activity_at: '2026-12-24T16:05:00Z',
      }),
    ],
  },
];

export function mockSection(over: Partial<SectionProgressRow> = {}): SectionProgressRow {
  return {
    kid_id: OMAR,
    section_id: mockId(20),
    subject_id: SUBJECT,
    section_title: 'Integers',
    section_position: 1,
    lessons_total: 4,
    lessons_completed: 4,
    completed_pct: 100,
    avg_best_exam_pct: 90,
    last_activity_at: '2026-12-20T15:20:00Z',
    book: 'Year 9 maths',
    ...over,
  };
}

export function mockLesson(over: Partial<LessonProgressRow> = {}): LessonProgressRow {
  return {
    kid_id: OMAR,
    subject_id: SUBJECT,
    subject_position: 1,
    section_id: mockId(20),
    section_position: 1,
    lesson_id: mockId(30),
    lesson_title: 'Adding and subtracting integers',
    lesson_position: 1,
    watched_pct: 100,
    last_position_s: 0,
    quiz_attempts_submitted: 1,
    best_quiz_pct: 80,
    exam_attempts_used: 0,
    exam_max_attempts: null,
    best_exam_pct: null,
    completed_at: '2026-12-18T15:20:00Z',
    last_activity_at: '2026-12-18T15:20:00Z',
    status: 'completed',
    kind: 'lesson',
    completable: true,
    ...over,
  };
}

export function mockAttempt(over: Partial<AttemptHistoryRow> = {}): AttemptHistoryRow {
  return {
    attempt_id: mockId(50),
    kid_id: OMAR,
    assessment_id: mockId(60),
    kind: 'quiz',
    assessment_title: 'Adding and subtracting integers',
    lesson_id: mockId(30),
    lesson_title: 'Adding and subtracting integers',
    section_id: mockId(20),
    subject_id: SUBJECT,
    status: 'submitted',
    attempt_number: 1,
    max_attempts: null,
    started_at: '2026-12-18T15:20:00Z',
    deadline_at: null,
    submitted_at: '2026-12-18T15:31:00Z',
    score: 8,
    max_score: 10,
    percent: 80,
    counts_for_grade: true,
    ...over,
  };
}

const open = { completed_at: null, best_quiz_pct: null, quiz_attempts_submitted: 0 } as const;
const books = childBooks(
  [
    mockSection(),
    mockSection({
      section_id: mockId(21),
      section_title: 'Place value and rounding',
      section_position: 2,
      lessons_total: 3,
      lessons_completed: 1,
      completed_pct: 33.33,
      avg_best_exam_pct: null,
    }),
    mockSection({
      section_id: mockId(22),
      section_title: 'Expressions and equations',
      section_position: 3,
      lessons_total: 0,
      lessons_completed: 0,
      completed_pct: 0,
      avg_best_exam_pct: null,
    }),
    // Recap videos and no lesson yet (docs/adr/0137).
    mockSection({
      section_id: mockId(23),
      section_title: 'Angles',
      section_position: 4,
      lessons_total: 0,
      lessons_completed: 0,
      completed_pct: 0,
      avg_best_exam_pct: null,
    }),
  ],
  [
    mockLesson({
      section_id: mockId(23),
      section_position: 4,
      lesson_id: mockId(33),
      lesson_title: 'Recap: Angles',
      kind: 'recap',
      completable: false,
      status: 'not_started',
      watched_pct: 0,
      ...open,
    }),
    mockLesson(),
    mockLesson({
      lesson_id: mockId(31),
      lesson_position: 2,
      lesson_title: 'Multiplying integers',
      status: 'in_progress',
      watched_pct: 42,
      ...open,
    }),
    mockLesson({
      lesson_id: mockId(32),
      lesson_position: 3,
      lesson_title: 'Highest common factors',
      status: 'not_started',
      watched_pct: 0,
      ...open,
    }),
  ],
  [],
);

const child = mockFamily[0]!;

/** Made-up words; the real ones are the consent text of the server. */
const mockConsent: KidConsent = {
  version: '2026-12-07',
  words:
    'Sample words: we keep the first name, username and school year you choose.\n\nSample words: you can see the progress, and delete the account at any time.',
  accepted_at: '2026-12-08T10:00:00Z',
  recorded_by_admin: true,
};

export const mockLessonsDetail: ChildDetail = {
  child,
  consent: mockConsent,
  view: { tab: 'lessons', books },
};

export const mockAttemptsDetail: ChildDetail = {
  consent: { ...mockConsent, recorded_by_admin: false },
  child,
  view: {
    tab: 'attempts',
    attempts: {
      page: 1,
      pages: 2,
      total: 31,
      rows: [
        mockAttempt({
          attempt_id: mockId(51),
          kind: 'exam',
          assessment_title: 'Chapter 1 exam',
          lesson_id: null,
          lesson_title: null,
          score: 27,
          max_score: 30,
          percent: 90,
        }),
        mockAttempt({
          attempt_id: mockId(52),
          status: 'in_progress',
          score: null,
          percent: null,
          submitted_at: null,
          counts_for_grade: false,
          attempt_number: 2,
        }),
        mockAttempt(),
      ],
    },
  },
};

/** Made-up words; the real ones are the `consent.guardian` setting. */
export const mockConsentText = {
  version: '2026-12-07',
  text: 'Sample words: to give your child lessons, quizzes and exams, we keep only the first name, username and school year you choose, and their learning records.\n\nSample words: you can see this progress, correct the details and delete the account at any time.\n\nSample words: there is no advertising and no tracking, and we never sell data.',
};

export const mockNewChild = {
  firstName: 'Salma',
  username: 'salma_h',
  schoolYear: '8',
  agreed: true,
};
