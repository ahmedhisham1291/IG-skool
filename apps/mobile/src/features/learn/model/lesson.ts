// One lesson as the lesson screen shows it, and the steps left to complete it. The server
// decides completion (save-progress and submit-attempt); the steps only explain it, with the
// threshold from packages/shared.

import { COMPLETION_WATCHED_PCT, canStartAttempt, examAttemptsLeft } from '@ig-skool/shared';
import type { OutlineLesson } from './outline';

export type VideoStatus = 'uploading' | 'ready' | 'errored';

export interface AssessmentInfo {
  id: string;
  title: string;
  timeLimitS: number | null;
  maxAttempts: number | null;
}

export interface LessonDetail {
  id: string;
  title: string;
  summary: string;
  notesMd: string;
  sectionId: string;
  /** The lab named by the lesson; shown only when the app carries it. */
  labSlug: string | null;
  video: { status: VideoStatus; durationS: number | null } | null;
  quiz: AssessmentInfo | null;
  exam: AssessmentInfo | null;
  /** The kid's saved progress; zeros before the first save. */
  watchedS: number;
  watchedPct: number;
  lastPositionS: number;
  completedAt: string | null;
}

export interface CompletionSteps {
  completed: boolean;
  /** Null when the lesson has no ready video: that part is skipped. */
  video: { done: boolean; watchedPct: number } | null;
  /** Null when the lesson has no exam. */
  exam: { done: boolean } | null;
}

export function completionSteps(
  detail: LessonDetail,
  stats: Pick<OutlineLesson, 'bestExamPct'> | null,
): CompletionSteps {
  const hasVideo = detail.video?.status === 'ready';
  return {
    completed: detail.completedAt !== null,
    video: hasVideo
      ? { done: detail.watchedPct >= COMPLETION_WATCHED_PCT, watchedPct: detail.watchedPct }
      : null,
    exam: detail.exam ? { done: (stats?.bestExamPct ?? null) !== null } : null,
  };
}

export interface ExamStanding {
  /** Null when the exam allows unlimited attempts. */
  left: number | null;
  max: number | null;
  canStart: boolean;
}

export function examStanding(
  exam: AssessmentInfo,
  stats: Pick<OutlineLesson, 'examAttemptsUsed'> | null,
): ExamStanding {
  const used = stats?.examAttemptsUsed ?? 0;
  const left = examAttemptsLeft({ exam_attempts_used: used, exam_max_attempts: exam.maxAttempts });
  return { left, max: exam.maxAttempts, canStart: canStartAttempt(used, exam.maxAttempts) };
}

export type LessonTab = 'notes' | 'quiz' | 'exam' | 'files' | 'lab';
export const LESSON_TABS: readonly LessonTab[] = ['notes', 'quiz', 'exam', 'files', 'lab'];
