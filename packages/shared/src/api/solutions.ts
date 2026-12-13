// What a review shows before an exam is finished for the kid (W32, ADR 0028; examFinished in
// exam-attempts.ts): only whether each answer was right. Quizzes always show keys and solutions.
import type { MarkFeedback } from '../marking/verdict.ts';

/**
 * Feedback without a hint at the key: only right, wrong or not answered. Codes such as
 * `precision` or `missing_unit` say something about the expected answer.
 */
export function plainFeedback(isCorrect: boolean, feedback: MarkFeedback): MarkFeedback {
  if (feedback === 'no_answer') return 'no_answer';
  return isCorrect ? 'correct' : 'incorrect';
}
