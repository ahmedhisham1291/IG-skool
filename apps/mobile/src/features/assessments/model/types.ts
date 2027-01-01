// Types of the assessments feature, from the shared API schemas of W11.
import type { AnswerInput } from '@ig-skool/shared';

export type {
  AnswerInput,
  AttemptQuestion,
  AttemptSummary,
  MarkedAnswer,
  ReviewQuestion,
  StartAttemptResponse,
  AttemptReviewResponse,
} from '@ig-skool/shared';

export interface SubmittedAnswerInput {
  question_id: string;
  answer: AnswerInput;
}

/** One closed attempt at an exam, with its grade. */
export interface AttemptGrade {
  attemptId: string;
  /** 1 for the first attempt. */
  number: number;
  at: string;
  percent: number | null;
  /** Sent after the time limit, so it counts for no grade. */
  late: boolean;
}

/** What the exam start screen knows before an attempt is started. */
export interface ExamIntro {
  assessmentId: string;
  title: string;
  timeLimitS: number;
  maxAttempts: number;
  attemptsUsed: number;
  /** An attempt still open on the server, to resume without using another one. */
  openAttempt: { id: string; deadlineAt: string | null } | null;
  /** The latest closed attempt, for its results. */
  lastClosedAttemptId: string | null;
  /** Every closed attempt, the first one first. */
  grades: AttemptGrade[];
}
