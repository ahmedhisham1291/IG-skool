// The exam attempts rule, written once (W37): how many attempts a kid has left, whether another
// may start, and when an exam is finished for the kid (W32, ADR 0028). The phone app, the panel
// and the Edge Functions all use these; the limits themselves come from the exam row, which the
// database fills from the admin's settings (set_exam_defaults).

export interface AttemptOutcome {
  status: 'in_progress' | 'submitted' | 'expired';
  score: number | null;
  max_score: number | null;
}

/** Attempts the kid may still start; null when there is no limit (quizzes). */
export function attemptsLeft(attemptCount: number, maxAttempts: number | null): number | null {
  return maxAttempts === null ? null : Math.max(0, maxAttempts - attemptCount);
}

/** True when another attempt may start: always without a limit, else while one is left. */
export function canStartAttempt(attemptCount: number, maxAttempts: number | null): boolean {
  const left = attemptsLeft(attemptCount, maxAttempts);
  return left === null || left > 0;
}

function fullMarks(a: AttemptOutcome): boolean {
  return a.max_score !== null && a.max_score > 0 && a.score === a.max_score;
}

/**
 * An exam opens its solutions once it is finished for the kid: every allowed attempt is closed
 * (submitted or expired), or one closed attempt scored full marks. Evaluated on every review, so
 * a raised max_attempts closes them again until the new attempts are used.
 */
export function examFinished(attempts: readonly AttemptOutcome[], maxAttempts: number): boolean {
  const closed = attempts.filter((a) => a.status !== 'in_progress');
  return closed.some(fullMarks) || closed.length >= maxAttempts;
}
