// The kid's course outline from the progress functions (docs/adr/0008): sections with their
// lessons, each lesson's state, and the one lesson the Continue card leads to. Pure.

import {
  type LessonPlacementRow,
  type LessonProgressRow,
  type SectionProgressRow,
  type SubjectProgressRow,
  type UnitTestProgressRow,
  lessonsOfSection,
} from '@ig-skool/shared';
import { type OutlineUnitTest, toUnitTest } from './unitTest';

export type LessonState = 'locked' | 'done' | 'in_progress' | 'not_started';

export interface OutlineLesson {
  id: string;
  title: string;
  sectionId: string;
  state: LessonState;
  /** 0 to 100. */
  watchedPct: number;
  lastPositionS: number;
  /** The lesson grade; null until an exam is submitted in time. */
  bestExamPct: number | null;
  bestQuizPct: number | null;
  quizAttemptsSubmitted: number;
  examAttemptsUsed: number;
  examMaxAttempts: number | null;
  completedAt: string | null;
}

export interface OutlineSection {
  id: string;
  title: string;
  subjectId: string;
  /** The book the unit follows (W181); null: the subject's units have no book heading. */
  book: string | null;
  lessonsTotal: number;
  lessonsCompleted: number;
  /** Average of the lesson grades so far; null before the first exam. */
  avgGradePct: number | null;
  locked: boolean;
  lessons: OutlineLesson[];
  /** The section's end-of-unit test, shown after its lessons; null when it has none. */
  unitTest: OutlineUnitTest | null;
}

export interface OutlineSubject {
  id: string;
  title: string;
  lessonsTotal: number;
  lessonsCompleted: number;
  avgGradePct: number | null;
  sections: OutlineSection[];
}

export interface ContinueTarget {
  lessonId: string;
  lessonTitle: string;
  sectionTitle: string;
  /** `resume` picks up a started lesson; `start` opens the next new one. */
  mode: 'resume' | 'start';
  positionS: number;
  /** 0 to 1, for the arc. */
  progress: number;
}

export interface Outline {
  subjects: OutlineSubject[];
  /** Null when every open lesson is done, or when lessons are locked. */
  next: ContinueTarget | null;
  open: boolean;
  lessonCount: number;
}

export interface OutlineInput {
  subjects: SubjectProgressRow[];
  sections: SectionProgressRow[];
  lessons: LessonProgressRow[];
  /** Where lessons are also shown besides their home unit (W181); none when left out. */
  placements?: LessonPlacementRow[];
  /** Published unit tests of the kid's year (W66c); none when left out. */
  unitTests?: UnitTestProgressRow[];
  /** The free period (or later a plan): when false every lesson is locked, as on the server. */
  open: boolean;
}

export function lessonState(row: LessonProgressRow, open: boolean): LessonState {
  if (!open) return 'locked';
  if (row.status === 'completed') return 'done';
  return row.status;
}

function toLesson(row: LessonProgressRow, open: boolean): OutlineLesson {
  return {
    id: row.lesson_id,
    title: row.lesson_title,
    sectionId: row.section_id,
    state: lessonState(row, open),
    watchedPct: row.watched_pct,
    lastPositionS: row.last_position_s,
    bestExamPct: row.best_exam_pct,
    bestQuizPct: row.best_quiz_pct,
    quizAttemptsSubmitted: row.quiz_attempts_submitted,
    examAttemptsUsed: row.exam_attempts_used,
    examMaxAttempts: row.exam_max_attempts,
    completedAt: row.completed_at,
  };
}

function inCourseOrder(a: LessonProgressRow, b: LessonProgressRow): number {
  return (
    a.subject_position - b.subject_position ||
    a.section_position - b.section_position ||
    a.lesson_position - b.lesson_position
  );
}

/** The started lesson touched last, else the first new lesson in course order. */
export function pickNext(
  lessons: LessonProgressRow[],
  sectionTitles: ReadonlyMap<string, string>,
  open: boolean,
): ContinueTarget | null {
  if (!open) return null;
  const started = lessons
    .filter((l) => l.status === 'in_progress')
    .sort((a, b) => (b.last_activity_at ?? '').localeCompare(a.last_activity_at ?? ''));
  const resume = started[0];
  const row = resume ?? [...lessons].sort(inCourseOrder).find((l) => l.status === 'not_started');
  if (!row) return null;
  return {
    lessonId: row.lesson_id,
    lessonTitle: row.lesson_title,
    sectionTitle: sectionTitles.get(row.section_id) ?? '',
    mode: resume ? 'resume' : 'start',
    positionS: resume ? row.last_position_s : 0,
    progress: resume ? row.watched_pct / 100 : 0,
  };
}

export function buildOutline({
  subjects,
  sections,
  lessons,
  placements = [],
  unitTests = [],
  open,
}: OutlineInput): Outline {
  const ordered = [...lessons].sort(inCourseOrder);
  const tests = new Map(unitTests.map((t) => [t.section_id, t]));
  const sectionTitles = new Map(sections.map((s) => [s.section_id, s.section_title]));
  const outlineSubjects = [...subjects]
    .sort((a, b) => a.subject_position - b.subject_position)
    .map((subject) => ({
      id: subject.subject_id,
      title: subject.subject_title,
      lessonsTotal: subject.lessons_total,
      lessonsCompleted: subject.lessons_completed,
      avgGradePct: subject.avg_best_exam_pct,
      sections: sections
        .filter((s) => s.subject_id === subject.subject_id)
        .sort((a, b) => a.section_position - b.section_position)
        .map((s) => ({
          id: s.section_id,
          title: s.section_title,
          subjectId: s.subject_id,
          book: s.book ?? null,
          lessonsTotal: s.lessons_total,
          lessonsCompleted: s.lessons_completed,
          avgGradePct: s.avg_best_exam_pct,
          locked: !open,
          lessons: lessonsOfSection(ordered, placements, s.section_id).map((l) =>
            toLesson(l, open),
          ),
          unitTest: unitTestOf(tests, s.section_id, open),
        })),
    }))
    .filter((subject) => subject.sections.length > 0);
  return {
    subjects: outlineSubjects,
    next: pickNext(lessons, sectionTitles, open),
    open,
    lessonCount: lessons.length,
  };
}

function unitTestOf(
  tests: ReadonlyMap<string, UnitTestProgressRow>,
  sectionId: string,
  open: boolean,
): OutlineUnitTest | null {
  const row = tests.get(sectionId);
  return row ? toUnitTest(row, open) : null;
}

export function findSection(outline: Outline, sectionId: string): OutlineSection | null {
  for (const subject of outline.subjects) {
    const found = subject.sections.find((s) => s.id === sectionId);
    if (found) return found;
  }
  return null;
}

export function findLesson(
  outline: Outline,
  lessonId: string,
): { lesson: OutlineLesson; section: OutlineSection } | null {
  for (const subject of outline.subjects) {
    for (const section of subject.sections) {
      const lesson = section.lessons.find((l) => l.id === lessonId);
      if (lesson) return { lesson, section };
    }
  }
  return null;
}
