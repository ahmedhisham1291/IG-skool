// The exam start screen: whether to resume, start, or show that no attempts are left.
import { AppError, attemptsLeft as left, canStartAttempt } from '@ig-skool/shared';
import type { AttemptGrade, ExamIntro } from './types';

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
  submitted_at: string | null;
  score: number | null;
  max_score: number | null;
}

/** The grades of the closed attempts, from attempts newest first to grades oldest first. */
function gradesOf(attempts: AttemptRow[]): AttemptGrade[] {
  return [...attempts].reverse().flatMap((a, i) =>
    a.status === 'in_progress'
      ? []
      : [
          {
            attemptId: a.id,
            number: i + 1,
            at: a.submitted_at ?? a.started_at,
            percent: a.score !== null && a.max_score ? (100 * a.score) / a.max_score : null,
            late: a.status === 'expired',
          },
        ],
  );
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
    grades: gradesOf(attempts),
  };
}

export type IntroAction = 'resume' | 'start' | 'none_left';

/**
 * An open attempt is always resumed, whatever the phone's clock says about its deadline: only the
 * server's clock ends an attempt. The resume is sent with `resume_only`, so for one that is over
 * the server closes it and answers `conflict`, and the intro is read again (docs/adr/0142).
 */
export function introAction(intro: ExamIntro): IntroAction {
  if (intro.openAttempt) return 'resume';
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
