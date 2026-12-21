// One lesson as the lesson screen shows it, and the steps left to complete it. The server
// decides completion (save-progress, answer-question and submit-attempt); the steps only
// explain it, with the threshold from packages/shared.

import { COMPLETION_WATCHED_PCT, type LessonMistake } from '@ig-skool/shared';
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
  /** A one-topic lesson or a recap item (docs/adr/0112). */
  kind: 'lesson' | 'recap';
  /** The common mistakes of a one-topic lesson; empty hides the tab. */
  mistakes: LessonMistake[];
  /** A lesson: the recap item that covers it, if any. */
  recap: { id: string; title: string } | null;
  /** A recap item: the lessons it covers, in order. */
  covers: { id: string; title: string }[];
  /** The kid's saved progress; zeros before the first save. */
  watchedS: number;
  watchedPct: number;
  lastPositionS: number;
  completedAt: string | null;
}

export interface CompletionSteps {
  completed: boolean;
  /** Null when the lesson has no ready video with a duration: that part is skipped. */
  video: { done: boolean; watchedPct: number } | null;
  /** Null when the lesson has no quiz. */
  quiz: { done: boolean } | null;
}

export function completionSteps(
  detail: LessonDetail,
  stats: Pick<OutlineLesson, 'quizAttemptsSubmitted'> | null,
): CompletionSteps {
  // The server's rule (lesson_completable(), completeIfDone): a ready video with a duration.
  const hasVideo = detail.video?.status === 'ready' && (detail.video.durationS ?? 0) > 0;
  return {
    completed: detail.completedAt !== null,
    video: hasVideo
      ? { done: detail.watchedPct >= COMPLETION_WATCHED_PCT, watchedPct: detail.watchedPct }
      : null,
    quiz: detail.quiz ? { done: (stats?.quizAttemptsSubmitted ?? 0) > 0 } : null,
  };
}

/** A lesson's parts in the owner's order (docs/adr/0112); a chapter's exam is not one of them. */
export type LessonTab = 'notes' | 'mistakes' | 'quiz' | 'lab' | 'files';
export const LESSON_TABS: readonly LessonTab[] = ['notes', 'mistakes', 'quiz', 'lab', 'files'];

/** The tabs a lesson shows: each only when it has something to show, and Notes always. */
export function lessonTabs(
  detail: Pick<LessonDetail, 'kind' | 'mistakes'>,
  has: { lab: boolean; files: boolean },
): LessonTab[] {
  if (detail.kind === 'recap') return ['notes', ...(has.lab ? (['lab'] as const) : [])];
  return LESSON_TABS.filter(
    (tab) =>
      (tab !== 'mistakes' || detail.mistakes.length > 0) &&
      (tab !== 'lab' || has.lab) &&
      (tab !== 'files' || has.files),
  );
}

/**
 * A one-topic lesson with nothing to show yet (docs/adr/0117): no video, no quiz, no notes, no
 * common mistakes and no lab. It opens to a calm "coming soon" page; a lesson with any one of them
 * shows what it has, and each missing part says it is on its way.
 */
export function isComingSoon(
  detail: Pick<LessonDetail, 'kind' | 'video' | 'quiz' | 'notesMd' | 'mistakes'>,
  has: { lab: boolean },
): boolean {
  return (
    detail.kind === 'lesson' &&
    detail.video === null &&
    detail.quiz === null &&
    detail.notesMd.trim() === '' &&
    detail.mistakes.length === 0 &&
    !has.lab
  );
}
