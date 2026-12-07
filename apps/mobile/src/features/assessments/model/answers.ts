// Answers as the kid gives them, before they are sent.
import type { AnswerInput, AttemptQuestion } from '@ig-skool/shared';
import { finalAnswer } from './keypad';

/** A choice for multiple choice, the typed text (keypad form) for numeric and exact. */
export type Draft = { choice: string } | { text: string };

export function isAnswered(draft: Draft | undefined): draft is Draft {
  if (!draft) return false;
  return 'choice' in draft ? draft.choice.length > 0 : draft.text.trim().length > 0;
}

/** What is sent for marking, or null when nothing was given. */
export function toAnswerInput(draft: Draft | undefined): AnswerInput | null {
  if (!isAnswered(draft)) return null;
  return 'choice' in draft ? { choice: draft.choice } : { text: finalAnswer(draft.text) };
}

export function draftText(draft: Draft | undefined): string {
  return draft && 'text' in draft ? draft.text : '';
}

export function draftChoice(draft: Draft | undefined): string | null {
  return draft && 'choice' in draft ? draft.choice : null;
}

/** Whether the question is answered with the keypad (numeric and exact) or by choosing. */
export function usesKeypad(question: Pick<AttemptQuestion, 'type'>): boolean {
  return question.type !== 'mcq';
}
