// Numbers for the results and review screens.
import type { AttemptReviewResponse, ReviewQuestion } from './types';

export interface ResultSummary {
  kind: 'quiz' | 'exam';
  /** 0 to 100, or null while there is no score. */
  percent: number | null;
  score: number;
  maxScore: number;
  correct: number;
  total: number;
  /** Submitted after the deadline and the grace period: counts for nothing. */
  late: boolean;
  /** Minutes and seconds from start to submission, when both are known. */
  durationS: number | null;
}

export function summarise(review: AttemptReviewResponse): ResultSummary {
  const { attempt, questions } = review;
  const started = Date.parse(attempt.started_at);
  const ended = attempt.submitted_at ? Date.parse(attempt.submitted_at) : NaN;
  const durationS =
    Number.isFinite(started) && Number.isFinite(ended)
      ? Math.max(0, Math.round((ended - started) / 1000))
      : null;
  return {
    kind: attempt.kind,
    percent: attempt.percent,
    score: attempt.score ?? 0,
    maxScore: attempt.max_score ?? questions.reduce((s, q) => s + q.marks, 0),
    correct: questions.filter((q) => q.is_correct).length,
    total: questions.length,
    late: attempt.status === 'expired',
    durationS,
  };
}

export type ReviewFilter = 'all' | 'wrong';

export function filterReview(questions: ReviewQuestion[], filter: ReviewFilter): ReviewQuestion[] {
  return filter === 'all' ? questions : questions.filter((q) => !q.is_correct);
}

/** The grade arc: the score as a share of 1. */
export function gradeShare(summary: ResultSummary): number {
  return summary.percent === null ? 0 : Math.min(1, Math.max(0, summary.percent / 100));
}

/** Below this a quiz earns no points either (docs/adr/0171): the lab is the better next step. */
export const WEAK_QUIZ_PCT = 70;

export function isWeakQuiz(attempt: { kind: string; percent: number | null }): boolean {
  return attempt.kind === 'quiz' && attempt.percent !== null && attempt.percent < WEAK_QUIZ_PCT;
}
