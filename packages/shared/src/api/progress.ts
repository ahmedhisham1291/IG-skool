// Progress and grades (W13): the rows of the SQL functions the kid, parent and teacher screens
// call with `supabase.rpc(...)`, and their arguments. The numbers are computed in SQL
// (supabase/migrations/*_progress_grades.sql); these schemas only describe them, so no rule is
// written twice. Percentages have 2 decimals; times are ISO 8601 strings in UTC.
import { z } from 'zod';
import { assessmentKindSchema, attemptStatusSchema } from './attempts.ts';
import { attemptsLeft } from './exam-attempts.ts';

/** Names of the functions, for `supabase.rpc(PROGRESS_RPC.kidLessons, args)`. */
export const PROGRESS_RPC = {
  kidLessons: 'kid_lesson_progress',
  kidSections: 'kid_section_progress',
  kidSubjects: 'kid_subject_progress',
  kidAttempts: 'kid_attempt_history',
  kidsSummary: 'kids_progress_summary',
  classLessons: 'class_lesson_progress',
  classLessonsByKid: 'class_progress_by_kid',
  kidTimeSpent: 'kid_time_spent',
  kidUnitTests: 'kid_unit_test_progress',
  kidPlacements: 'kid_lesson_placements',
} as const;

/** Most rows one kid_attempt_history call returns; the function refuses more. */
export const MAX_HISTORY_PAGE = 200;
export const DEFAULT_HISTORY_PAGE = 50;

/** Error code the functions raise when the caller may not read the kid or class (or the session is weak). */
export const PROGRESS_FORBIDDEN_SQLSTATE = '42501';

const pct = z.number().min(0).max(100);
const count = z.number().int().min(0);
const timestamp = z.string();

export const lessonStatusSchema = z.enum(['not_started', 'in_progress', 'completed']);
export type LessonStatus = z.infer<typeof lessonStatusSchema>;

/** A one-topic lesson, or a recap item over several lessons (docs/adr/0112). */
export const lessonKindSchema = z.enum(['lesson', 'recap']);
export type LessonKind = z.infer<typeof lessonKindSchema>;

// Arguments (strict: unknown fields refused) -------------------------------------------------

export const kidProgressArgs = z.strictObject({ p_kid: z.uuid(), p_subject: z.uuid().optional() });
export const kidSubjectsArgs = z.strictObject({ p_kid: z.uuid() });
export const kidAttemptsArgs = z.strictObject({
  p_kid: z.uuid(),
  p_lesson: z.uuid().optional(),
  p_limit: z.number().int().min(1).max(MAX_HISTORY_PAGE).optional(),
  /** Pages back: pass the started_at of the last row of the previous page. */
  p_before: z.iso.datetime({ offset: true }).optional(),
});
export const kidsSummaryArgs = z.strictObject({
  p_class: z.uuid().optional(),
  p_subject: z.uuid().optional(),
});
export const classLessonsArgs = z.strictObject({ p_class: z.uuid() });

// Rows -------------------------------------------------------------------------------------------

/** kid_lesson_progress and class_lesson_progress: one row per kid and live lesson. */
export const lessonProgressRow = z.object({
  kid_id: z.uuid(),
  subject_id: z.uuid(),
  subject_position: z.number().int(),
  section_id: z.uuid(),
  section_position: z.number().int(),
  lesson_id: z.uuid(),
  lesson_title: z.string(),
  lesson_position: z.number().int(),
  watched_pct: pct,
  last_position_s: count,
  quiz_attempts_submitted: count,
  /** Best submitted quiz: the lesson grade (`lessonGradePct`); null until a quiz try is finished. */
  best_quiz_pct: pct.nullable(),
  /** Every started exam attempt, expired ones included: compare with exam_max_attempts. */
  exam_attempts_used: count,
  /** Null when the lesson has no published exam. */
  exam_max_attempts: z.number().int().positive().nullable(),
  /**
   * Best submitted exam whose lesson_id is this lesson; a one-topic lesson has none, so null
   * (docs/adr/0112). Not the lesson grade: that is `lessonGradePct`.
   */
  best_exam_pct: pct.nullable(),
  completed_at: timestamp.nullable(),
  last_activity_at: timestamp.nullable(),
  status: lessonStatusSchema,
  /** The lesson's kind (#300); missing from a server before it, which is read as 'lesson'. */
  kind: lessonKindSchema.optional(),
  /**
   * Whether the lesson has something to complete (v_completable_lessons, docs/adr/0117): false
   * for a coming-soon lesson and a recap item. Missing from a server before it: the row counts.
   */
  completable: z.boolean().optional(),
});

/** class_progress_by_kid: one row per kid of the class, with that kid's class_lesson_progress rows. */
export const classKidLessonsRow = z.object({
  kid_id: z.uuid(),
  lessons: z.array(lessonProgressRow),
});

/** kid_section_progress: one row per published section of a published subject. */
export const sectionProgressRow = z.object({
  kid_id: z.uuid(),
  section_id: z.uuid(),
  lessons_total: count,
  lessons_completed: count,
  completed_pct: pct,
  /** The chapter grade: the kid's best chapter exam percentage (W192); null before one counts. */
  avg_best_exam_pct: pct.nullable(),
  subject_id: z.uuid(),
  section_title: z.string(),
  section_position: z.number().int(),
  last_activity_at: timestamp.nullable(),
  /** The book the unit follows (W181); missing from a server before it, null: no heading. */
  book: z.string().nullable().optional(),
});

/** kid_subject_progress: one row per published subject. */
export const subjectProgressRow = z.object({
  kid_id: z.uuid(),
  subject_id: z.uuid(),
  subject_slug: z.string(),
  subject_title: z.string(),
  subject_position: z.number().int(),
  lessons_total: count,
  lessons_completed: count,
  completed_pct: pct,
  avg_best_exam_pct: pct.nullable(),
  last_activity_at: timestamp.nullable(),
});

/** kid_attempt_history: one row per attempt, newest first. */
export const attemptHistoryRow = z.object({
  attempt_id: z.uuid(),
  kid_id: z.uuid(),
  assessment_id: z.uuid(),
  kind: assessmentKindSchema,
  assessment_title: z.string(),
  /** Null for a section-level assessment. */
  lesson_id: z.uuid().nullable(),
  lesson_title: z.string().nullable(),
  section_id: z.uuid().nullable(),
  subject_id: z.uuid().nullable(),
  status: attemptStatusSchema,
  /** 1 for the kid's first attempt at this assessment. */
  attempt_number: z.number().int().positive(),
  max_attempts: z.number().int().positive().nullable(),
  started_at: timestamp,
  deadline_at: timestamp.nullable(),
  submitted_at: timestamp.nullable(),
  score: z.number().min(0).nullable(),
  max_score: z.number().min(0).nullable(),
  percent: pct.nullable(),
  /** False for open and expired attempts: they count for neither grade nor completion. */
  counts_for_grade: z.boolean(),
});

/** kids_progress_summary: one row per active kid the caller may see. */
export const kidSummaryRow = z.object({
  kid_id: z.uuid(),
  username: z.string(),
  display_name: z.string().nullable(),
  lessons_total: count,
  lessons_completed: count,
  completed_pct: pct,
  avg_best_exam_pct: pct.nullable(),
  last_activity_at: timestamp.nullable(),
});

/** kid_time_spent: video watched and closed exam time, in seconds (W23). Quizzes are not timed. */
export const kidTimeSpentRow = z.object({
  video_s: count,
  exam_s: count,
  exams: count,
});

export type KidTimeSpentRow = z.infer<typeof kidTimeSpentRow>;
export type KidProgressArgs = z.infer<typeof kidProgressArgs>;
export type KidAttemptsArgs = z.infer<typeof kidAttemptsArgs>;
export type KidsSummaryArgs = z.infer<typeof kidsSummaryArgs>;
export type LessonProgressRow = z.infer<typeof lessonProgressRow>;
export type SectionProgressRow = z.infer<typeof sectionProgressRow>;
export type SubjectProgressRow = z.infer<typeof subjectProgressRow>;
export type AttemptHistoryRow = z.infer<typeof attemptHistoryRow>;
export type KidSummaryRow = z.infer<typeof kidSummaryRow>;

/**
 * Whether a row is a one-topic lesson, written once for the parent's screens (docs/adr/0112): a
 * recap item is optional viewing that never completes and is never counted, so their lists leave
 * it out, as their "X of Y" already does. A coming-soon lesson stays: the parent sees it as coming
 * soon (docs/adr/0117). A row without a kind (a server before #300) is a lesson.
 */
export function isCountedLesson(row: { kind?: LessonKind | null | undefined }): boolean {
  return row.kind !== 'recap';
}

/** The rows that are counted lessons (`isCountedLesson`), in the order given. */
export function countedLessons<T extends { kind?: LessonKind | null | undefined }>(
  rows: readonly T[],
): T[] {
  return rows.filter(isCountedLesson);
}

/**
 * Whether a row is a lesson coming soon (docs/adr/0117), written once for every screen: a
 * one-topic lesson (`isCountedLesson`) that the server's lesson_completable() says has nothing to
 * complete, as the progress row's `completable` carries it. A recap item is never coming soon, and
 * a row without `completable` (a server before the column) is not.
 */
export function isComingSoonLesson(row: {
  kind?: LessonKind | null | undefined;
  completable?: boolean | null | undefined;
}): boolean {
  return isCountedLesson(row) && row.completable === false;
}

/**
 * Whether a teacher's list shows and counts a row, written once for the teacher's screens and
 * exports on the phone and the panel: a one-topic lesson (`isCountedLesson`) that is not coming
 * soon (`isComingSoonLesson`). A coming-soon lesson has no status or grade to report yet and the
 * server's "X of Y" leaves it out (docs/adr/0117), so their lists, grids and exports do too. A row
 * without `completable` (a server before the column) counts.
 */
export function isTrackedLesson(row: {
  kind?: LessonKind | null | undefined;
  completable?: boolean | null | undefined;
}): boolean {
  return isCountedLesson(row) && !isComingSoonLesson(row);
}

/** The rows a teacher's list shows and counts (`isTrackedLesson`), in the order given. */
export function trackedLessons<
  T extends { kind?: LessonKind | null | undefined; completable?: boolean | null | undefined },
>(rows: readonly T[]): T[] {
  return rows.filter(isTrackedLesson);
}

/**
 * The lesson grade, written once for every screen (docs/adr/0112): the best submitted quiz
 * percentage, null until a quiz try is finished. A one-topic lesson has no exam.
 */
export function lessonGradePct(row: { best_quiz_pct: number | null }): number | null {
  return row.best_quiz_pct;
}

/** Exam attempts the kid may still start; null when the lesson has no exam. */
export function examAttemptsLeft(
  row: Pick<LessonProgressRow, 'exam_attempts_used' | 'exam_max_attempts'>,
): number | null {
  return attemptsLeft(row.exam_attempts_used, row.exam_max_attempts);
}
