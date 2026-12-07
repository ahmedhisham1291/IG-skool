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
}
