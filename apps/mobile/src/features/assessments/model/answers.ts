// Answers as the kid gives them, before they are sent.
import type { AnswerInput, AttemptQuestion } from '@ig-skool/shared';
import { finalAnswer, pressKey, type KeypadKey, type TypedAnswer } from './keypad';

/** A choice for multiple choice, the typed text (keypad form) for numeric and exact. */
export type Draft = { choice: string } | TypedAnswer;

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

/** Where the next key types, or undefined for the end of the text. */
export function draftCaret(draft: Draft | undefined): number | undefined {
  return draft && 'text' in draft ? draft.caret : undefined;
}

/** The typed answer and its caret as one value: it changes with every key that does something. */
export function typedMark(draft: Draft | undefined): string {
  const text = draftText(draft);
  return text ? `${draftCaret(draft) ?? ''}|${text}` : '';
}

/** The draft after a key of the keypad. */
export function draftAfterKey(draft: Draft | undefined, key: KeypadKey): Draft {
  return pressKey(draft && 'text' in draft ? draft : { text: '' }, key);
}

export function draftChoice(draft: Draft | undefined): string | null {
  return draft && 'choice' in draft ? draft.choice : null;
}

/** Whether the question is answered with the keypad (numeric and exact) or by choosing. */
export function usesKeypad(question: Pick<AttemptQuestion, 'type'>): boolean {
  return question.type !== 'mcq';
}
