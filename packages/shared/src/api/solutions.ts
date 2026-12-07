// When a kid may see an exam's answer keys and worked solutions (W32, ADR 0028). An exam opens
// its solutions once it is finished for the kid: every allowed attempt is closed (submitted or
// expired), or one closed attempt scored full marks. Until then a review shows only whether each
// answer was right. Quizzes always show them. Evaluated on every review, so a raised
// max_attempts closes them again until the new attempts are used.
import type { MarkFeedback } from '../marking/verdict.ts';

export interface AttemptOutcome {
  status: 'in_progress' | 'submitted' | 'expired';
  score: number | null;
  max_score: number | null;
}

function fullMarks(a: AttemptOutcome): boolean {
  return a.max_score !== null && a.max_score > 0 && a.score === a.max_score;
}

/** True when every allowed attempt is closed or one closed attempt scored full marks. */
export function examFinished(attempts: readonly AttemptOutcome[], maxAttempts: number): boolean {
  const closed = attempts.filter((a) => a.status !== 'in_progress');
  return closed.some(fullMarks) || closed.length >= maxAttempts;
}

/** Attempts the kid may still start; null when there is no limit (quizzes). */
export function attemptsLeft(attemptCount: number, maxAttempts: number | null): number | null {
  return maxAttempts === null ? null : Math.max(0, maxAttempts - attemptCount);
}

/**
 * Feedback without a hint at the key: only right, wrong or not answered. Codes such as
 * `precision` or `missing_unit` say something about the expected answer.
 */
export function plainFeedback(isCorrect: boolean, feedback: MarkFeedback): MarkFeedback {
  if (feedback === 'no_answer') return 'no_answer';
  return isCorrect ? 'correct' : 'incorrect';
}
