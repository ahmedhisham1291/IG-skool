// The exam start screen: whether to resume, start, or show that no attempts are left.
import { EXAM_GRACE_S } from '@ig-skool/shared';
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

/** Defaults of CLAUDE.md, used only when an exam row leaves them empty. */
export const DEFAULT_TIME_LIMIT_S = 20 * 60;
export const DEFAULT_MAX_ATTEMPTS = 2;

/** `attempts` must be this kid's attempts at this exam, newest first. */
export function toExamIntro(assessment: AssessmentRow, attempts: AttemptRow[]): ExamIntro {
  const open = attempts.find((a) => a.status === 'in_progress') ?? null;
  const closed = attempts.find((a) => a.status !== 'in_progress') ?? null;
  return {
    assessmentId: assessment.id,
    title: assessment.title,
    timeLimitS: assessment.time_limit_s ?? DEFAULT_TIME_LIMIT_S,
    maxAttempts: assessment.max_attempts ?? DEFAULT_MAX_ATTEMPTS,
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
  return intro.attemptsUsed < intro.maxAttempts ? 'start' : 'none_left';
}

export function attemptsLeft(intro: ExamIntro): number {
  return Math.max(0, intro.maxAttempts - intro.attemptsUsed);
}
