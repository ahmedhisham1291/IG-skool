/** Why an answer was marked as it was. Clients map each code to a message in `strings.ts`. */
export const MARK_FEEDBACK = [
  'correct',
  'incorrect',
  'no_answer',
  'invalid',
  'precision',
  'wrong_form',
  'missing_unit',
  'wrong_unit',
  'too_long',
] as const;
export type MarkFeedback = (typeof MARK_FEEDBACK)[number];

/** The outcome of marking one answer, before marks are applied. */
export interface Verdict {
  correct: boolean;
  feedback: MarkFeedback;
  /** The answer in normal form, for storing and showing back; null when nothing could be read. */
  normalised: string | null;
}

/** The verdict for an answer longer than `MAX_ANSWER_LENGTH`: wrong, and nothing else is read. */
export const TOO_LONG: Verdict = { correct: false, feedback: 'too_long', normalised: null };
