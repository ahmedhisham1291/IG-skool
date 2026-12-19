// The keypad check of a lesson pack (W180): a right answer to every typed question must be one a
// pupil can enter with the phone's answer keypad (keypad.ts) and its letters key, and the engine
// must mark it right as typed there. A question whose answer needs a sign the keypad lacks fails
// CI, so a missing key is found by a check, not by a child in a quiz.

import { keypadCanType, keypadSpelling } from '../keypad.ts';
import { mark } from '../marking/index.ts';
import type { PackQuestion } from './pack.ts';
import { keyedNumberText } from './key-text.ts';

/** The right answers of a typed question as its key writes them. */
function keyForms(question: PackQuestion): string[] {
  if (question.type === 'exact') return question.answer_key.accepted;
  if (question.type !== 'numeric') return [];
  const key = question.answer_key;
  const text = keyedNumberText(key);
  const withUnits = (key.units ?? []).map((unit) => `${text} ${unit}`);
  return key.unit_required ? withUnits : [text, ...withUnits];
}

/** Right answers that the keypad can type, as the keypad types them. */
export function keypadAnswers(question: PackQuestion): string[] {
  const typed = keyForms(question)
    .map(keypadSpelling)
    .filter((form) => keypadCanType(form));
  return typed.filter((form) => mark(question, question.answer_key, { text: form }).isCorrect);
}

/** `ref: problem` for every typed question with no right answer the keypad can enter. */
export function checkKeypadAnswers(questions: readonly PackQuestion[]): string[] {
  return questions
    .filter((question) => question.type !== 'mcq')
    .filter((question) => keypadAnswers(question).length === 0)
    .map(
      (question) =>
        `${question.ref}: no right answer can be typed with the answer keypad (key forms: ${keyForms(question).join(' | ')})`,
    );
}
