import { describe, expect, it } from 'vitest';
import {
  attemptHistoryRow,
  classKidLessonsRow,
  countedLessons,
  examAttemptsLeft,
  isComingSoonLesson,
  isCountedLesson,
  isTrackedLesson,
  kidAttemptsArgs,
  kidProgressArgs,
  kidsSummaryArgs,
  kidSummaryRow,
  lessonGradePct,
  lessonProgressRow,
  MAX_HISTORY_PAGE,
  sectionProgressRow,
  subjectProgressRow,
  trackedLessons,
} from './progress.ts';

const KID = '50000000-0000-4000-8000-000000000001';
const ID = '50000000-0000-4000-8000-000000000002';
const AT = '2026-12-07T10:00:00.123+00:00';

const lesson = {
  kid_id: KID,
  subject_id: ID,
  subject_position: 0,
  section_id: ID,
  section_position: 1,
  lesson_id: ID,
  lesson_title: 'Fractions',
  lesson_position: 2,
  watched_pct: 98,
  last_position_s: 590,
  quiz_attempts_submitted: 1,
  best_quiz_pct: 60,
  exam_attempts_used: 2,
  exam_max_attempts: 2,
  best_exam_pct: 80,
  completed_at: AT,
  last_activity_at: AT,
  status: 'completed',
};

describe('arguments', () => {
  it('refuse unknown fields and bad ids', () => {
    expect(kidProgressArgs.safeParse({ p_kid: KID }).success).toBe(true);
    expect(kidProgressArgs.safeParse({ p_kid: KID, kid_id: KID }).success).toBe(false);
    expect(kidProgressArgs.safeParse({ p_kid: 'kid1' }).success).toBe(false);
    expect(kidsSummaryArgs.safeParse({}).success).toBe(true);
    expect(kidsSummaryArgs.safeParse({ p_class: 'x' }).success).toBe(false);
  });

  it('bound the history page like the SQL function', () => {
    expect(kidAttemptsArgs.safeParse({ p_kid: KID, p_limit: MAX_HISTORY_PAGE }).success).toBe(true);
    expect(kidAttemptsArgs.safeParse({ p_kid: KID, p_limit: MAX_HISTORY_PAGE + 1 }).success).toBe(
      false,
    );
    expect(kidAttemptsArgs.safeParse({ p_kid: KID, p_limit: 0 }).success).toBe(false);
    expect(kidAttemptsArgs.safeParse({ p_kid: KID, p_before: AT }).success).toBe(true);
    expect(kidAttemptsArgs.safeParse({ p_kid: KID, p_before: 'yesterday' }).success).toBe(false);
  });
});

describe('rows', () => {
  it('read a lesson row and refuse an unknown status', () => {
    expect(lessonProgressRow.parse(lesson)).toEqual(lesson);
    expect(lessonProgressRow.safeParse({ ...lesson, status: 'done' }).success).toBe(false);
    expect(lessonProgressRow.safeParse({ ...lesson, best_exam_pct: 101 }).success).toBe(false);
  });

  it('read section, subject, summary and history rows', () => {
    const totals = {
      lessons_total: 2,
      lessons_completed: 1,
      completed_pct: 50,
      avg_best_exam_pct: null,
      last_activity_at: null,
    };
    expect(
      sectionProgressRow.safeParse({
        kid_id: KID,
        section_id: ID,
        subject_id: ID,
        section_title: 'Number',
        section_position: 0,
        ...totals,
      }).success,
    ).toBe(true);
    expect(
      subjectProgressRow.safeParse({
        kid_id: KID,
        subject_id: ID,
        subject_slug: 'maths',
        subject_title: 'Maths',
        subject_position: 0,
        ...totals,
      }).success,
    ).toBe(true);
    expect(
      kidSummaryRow.safeParse({ kid_id: KID, username: 'sam_1', display_name: 'Sam', ...totals })
        .success,
    ).toBe(true);
    expect(
      attemptHistoryRow.safeParse({
        attempt_id: ID,
        kid_id: KID,
        assessment_id: ID,
        kind: 'exam',
        assessment_title: 'Exam',
        lesson_id: ID,
        lesson_title: 'Fractions',
        section_id: ID,
        subject_id: ID,
        status: 'expired',
        attempt_number: 2,
        max_attempts: 2,
        started_at: AT,
        deadline_at: AT,
        submitted_at: AT,
        score: 10,
        max_score: 10,
        percent: 100,
        counts_for_grade: false,
      }).success,
    ).toBe(true);
  });
});

describe('lessonGradePct', () => {
  it('is the best quiz percentage: a one-topic lesson has no exam (docs/adr/0112)', () => {
    const quizOnly = lessonProgressRow.parse({ ...lesson, best_quiz_pct: 80, best_exam_pct: null });
    const examOnly = lessonProgressRow.parse({ ...lesson, best_quiz_pct: null, best_exam_pct: 90 });
    expect(lessonGradePct(quizOnly)).toBe(80);
    expect(lessonGradePct(examOnly)).toBeNull();
  });
});

describe('examAttemptsLeft', () => {
  it('counts what is left and never goes below zero', () => {
    expect(examAttemptsLeft({ exam_attempts_used: 1, exam_max_attempts: 2 })).toBe(1);
    expect(examAttemptsLeft({ exam_attempts_used: 3, exam_max_attempts: 2 })).toBe(0);
    expect(examAttemptsLeft({ exam_attempts_used: 0, exam_max_attempts: null })).toBeNull();
  });
});

describe('lesson kind (docs/adr/0112)', () => {
  it('carries the kind of a row, and reads a row without one (a server before #300) as a lesson', () => {
    const recap = lessonProgressRow.parse({ ...lesson, kind: 'recap' });
    const plain = lessonProgressRow.parse(lesson);
    expect(recap.kind).toBe('recap');
    expect(lessonProgressRow.parse({ ...lesson, kind: 'lesson' }).kind).toBe('lesson');
    expect(plain.kind).toBeUndefined();
    expect(isCountedLesson(plain)).toBe(true);
    expect(isCountedLesson(recap)).toBe(false);
    expect(lessonProgressRow.safeParse({ ...lesson, kind: 'exam' }).success).toBe(false);
  });

  it('keeps the counted lessons of a class row, in order', () => {
    const row = classKidLessonsRow.parse({
      kid_id: KID,
      lessons: [
        { ...lesson, lesson_title: 'Recap: fractions', kind: 'recap' },
        { ...lesson, kind: 'lesson' },
        { ...lesson, lesson_title: 'Decimals' },
      ],
    });
    expect(countedLessons(row.lessons).map((l) => l.lesson_title)).toEqual([
      'Fractions',
      'Decimals',
    ]);
  });
});

describe("a teacher's lessons (docs/adr/0117)", () => {
  it('reads completable, and a row without it (a server before the column) counts', () => {
    const plain = lessonProgressRow.parse(lesson);
    const soon = lessonProgressRow.parse({ ...lesson, kind: 'lesson', completable: false });
    const ready = lessonProgressRow.parse({ ...lesson, kind: 'lesson', completable: true });
    const recap = lessonProgressRow.parse({ ...lesson, kind: 'recap', completable: false });
    expect(plain.completable).toBeUndefined();
    expect(soon.completable).toBe(false);
    expect(lessonProgressRow.safeParse({ ...lesson, completable: 'yes' }).success).toBe(false);
    expect([plain, ready, soon, recap].map(isTrackedLesson)).toEqual([true, true, false, false]);
  });

  it('calls only a one-topic lesson the server says has nothing to complete coming soon', () => {
    const plain = lessonProgressRow.parse(lesson);
    const soon = lessonProgressRow.parse({ ...lesson, kind: 'lesson', completable: false });
    const ready = lessonProgressRow.parse({ ...lesson, kind: 'lesson', completable: true });
    const recap = lessonProgressRow.parse({ ...lesson, kind: 'recap', completable: false });
    const noKind = lessonProgressRow.parse({ ...lesson, completable: false });
    expect([plain, ready, soon, recap, noKind].map(isComingSoonLesson)).toEqual([
      false,
      false,
      true,
      false,
      true,
    ]);
  });

  it('leaves a coming-soon lesson to the parent: counted, not tracked', () => {
    const soon = lessonProgressRow.parse({ ...lesson, kind: 'lesson', completable: false });
    expect(isCountedLesson(soon)).toBe(true);
    expect(isTrackedLesson(soon)).toBe(false);
  });

  it('keeps the tracked lessons of a class row, in order', () => {
    const row = classKidLessonsRow.parse({
      kid_id: KID,
      lessons: [
        { ...lesson, lesson_title: 'Recap: fractions', kind: 'recap', completable: false },
        { ...lesson, lesson_title: 'Percentages', kind: 'lesson', completable: false },
        { ...lesson, kind: 'lesson', completable: true },
        { ...lesson, lesson_title: 'Decimals' },
      ],
    });
    expect(trackedLessons(row.lessons).map((l) => l.lesson_title)).toEqual([
      'Fractions',
      'Decimals',
    ]);
  });
});
