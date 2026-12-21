// The exam start screen: whether to resume, start, or show that no attempts are left.
import { AppError, EXAM_GRACE_S, attemptsLeft as left, canStartAttempt } from '@ig-skool/shared';
import type { ExamIntro } from './types';

export interface AssessmentRow {
  id: string;
  title: string;
  kind: 'quiz' | 'exam';
  time_limit_s: number | null;
  max_attempts: number | null;
}

export interface AttemptRow {
  id: string;
  status: 'in_progress' | 'submitted' | 'expired';
  started_at: string;
  deadline_at: string | null;
}

/**
 * `attempts` must be this kid's attempts at this exam, newest first. The limits come from the
 * exam row only: the database fills them from the admin's settings and its exam_limits
 * constraint keeps them set, so a row without them is an error, not a case for local defaults.
 */
export function toExamIntro(assessment: AssessmentRow, attempts: AttemptRow[]): ExamIntro {
  const { time_limit_s: timeLimitS, max_attempts: maxAttempts } = assessment;
  if (timeLimitS === null || maxAttempts === null)
    throw new AppError('internal', 'exam row without limits');
  const open = attempts.find((a) => a.status === 'in_progress') ?? null;
  const closed = attempts.find((a) => a.status !== 'in_progress') ?? null;
  return {
    assessmentId: assessment.id,
    title: assessment.title,
    timeLimitS,
    maxAttempts,
    attemptsUsed: attempts.length,
    openAttempt: open ? { id: open.id, deadlineAt: open.deadline_at } : null,
    lastClosedAttemptId: closed?.id ?? null,
  };
}

export type IntroAction = 'resume' | 'start' | 'none_left';

/**
 * Resume only an attempt the server will still take: one whose deadline and grace have not
 * passed by the device clock. This only chooses a button; the countdown itself runs on the
 * server's clock once start-attempt answers.
 */
export function introAction(intro: ExamIntro, deviceNowMs: number): IntroAction {
  const open = intro.openAttempt;
  if (open) {
    const end = open.deadlineAt ? Date.parse(open.deadlineAt) + EXAM_GRACE_S * 1000 : Infinity;
    if (deviceNowMs < end) return 'resume';
  }
  return canStartAttempt(intro.attemptsUsed, intro.maxAttempts) ? 'start' : 'none_left';
}

export function attemptsLeft(intro: ExamIntro): number {
  return left(intro.attemptsUsed, intro.maxAttempts) ?? 0;
}

/**
 * True when the attempt about to start, or the open one being resumed, is the kid's last: its
 * review then shows the solutions (get-attempt-review: after the last attempt or full marks).
 */
export function isLastAttempt(intro: ExamIntro, action: IntroAction): boolean {
  const current = action === 'start' ? intro.attemptsUsed + 1 : intro.attemptsUsed;
  return current >= intro.maxAttempts;
}
