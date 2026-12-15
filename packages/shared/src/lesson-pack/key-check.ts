// The answer-key check of a lesson pack (W46, docs/LESSON_PACK.md, "Answer checks"). It runs every
// key of a pack through the marking engine, the way a pupil's answer is marked, so that a key the
// engine cannot read, a right answer it marks wrong or a wrong answer it marks right is found in
// review instead of by a child. CI runs it on every pack under content/ (content-keys.test.ts).

import { z } from 'zod';

import { mark, normaliseExact } from '../marking/index.ts';
import type { ExactKey, NumericKey } from '../marking/index.ts';
import type { LessonPack, PackQuestion } from './pack.ts';

const answerList = z.array(z.string().min(1).max(200)).max(50);

/**
 * The typed answers a reviewer checked for one question: `right` must be marked correct and
 * `wrong` must not. For multiple choice they are option ids.
 */
export const answerCheckSchema = z.strictObject({
  right: answerList.default([]),
  wrong: answerList.default([]),
});
/** `answer-checks.json` next to a `pack.json`: the checked answers by question `ref`. */
export const answerChecksSchema = z.record(z.string(), answerCheckSchema);
export type AnswerChecks = z.output<typeof answerChecksSchema>;

const UNICODE_MINUS = '−';

function isCorrect(question: PackQuestion, typed: string): boolean {
  const answer = question.type === 'mcq' ? { choice: typed } : { text: typed };
  return mark(question, question.answer_key, answer).isCorrect;
}

/**
 * The keyed value written as a pupil would type it, at the precision the key asks for, and with
 * three figures for a bearing (`045`).
 */
export function keyedNumberText(key: NumericKey): string {
  const text = precisionText(key);
  return key.kind === 'bearing' ? text.replace(/^\d+/, (whole) => whole.padStart(3, '0')) : text;
}

function precisionText(key: NumericKey): string {
  if (key.decimal_places !== undefined) return key.value.toFixed(key.decimal_places);
  if (key.sig_figs !== undefined) {
    const text = key.value.toPrecision(key.sig_figs);
    return text.includes('e') ? String(Number(text)) : text;
  }
  return String(key.value);
}

function numericForms(key: NumericKey): { right: string[]; wrong: string[] } {
  const text = keyedNumberText(key);
  const bare = text.startsWith('-') ? [text, UNICODE_MINUS + text.slice(1)] : [text];
  const withUnits = (key.units ?? []).map((unit) => `${text} ${unit}`);
  const right = key.unit_required ? withUnits : [...bare, ...withUnits];
  const wrong: string[] = [];
  // A sign error and an answer out by a factor of ten must never be marked right.
  if (key.value !== 0)
    wrong.push(String(-key.value), String(key.value * 10), String(key.value / 10));
  return { right, wrong };
}

function exactForms(key: ExactKey): { right: string[]; wrong: string[] } {
  const right = key.accepted.flatMap((form) =>
    form.includes('-') ? [form, form.replaceAll('-', UNICODE_MINUS)] : [form],
  );
  const wrong: string[] = [];
  const first = key.accepted[0];
  // The first accepted form with its sign changed is a sign error, unless the answer is ± itself.
  if (first !== undefined && !/±|\+-|\+\/-|\\pm/.test(first)) {
    const flipped = first.startsWith('-') ? first.slice(1) : `-${first}`;
    if (normaliseExact(flipped) !== normaliseExact(first)) wrong.push(flipped);
  }
  return { right, wrong };
}

function builtInForms(question: PackQuestion): { right: string[]; wrong: string[] } {
  if (question.type === 'mcq') {
    const correct = question.answer_key.correct;
    const others = (question.options ?? []).map((o) => o.id).filter((id) => id !== correct);
    return { right: [correct], wrong: others };
  }
  if (question.type === 'numeric') return numericForms(question.answer_key);
  return exactForms(question.answer_key);
}

function duplicateOptions(question: PackQuestion): string[] {
  if (question.type !== 'mcq') return [];
  const seen = new Map<string, string>();
  const problems: string[] = [];
  for (const option of question.options ?? []) {
    const shown = option.text_md.replace(/\s+/g, '');
    const earlier = seen.get(shown);
    if (earlier !== undefined) problems.push(`options ${earlier} and ${option.id} say the same`);
    else seen.set(shown, option.id);
  }
  return problems;
}

/**
 * Every problem with the keys of a pack, as `ref: problem` lines; empty when all is well. Checks
 * the keyed answer in its usual forms (a unicode minus, each unit), common wrong answers (the sign
 * changed, ten times too big or small), every other option of a multiple-choice question, options
 * with the same text, and the reviewer's own `checks`.
 */
export function checkPackKeys(pack: LessonPack, checks: AnswerChecks = {}): string[] {
  return checkQuestionKeys(pack.questions, checks);
}

/** The same check for any list of pack questions (a unit test's own questions, W66c). */
export function checkQuestionKeys(
  questions: readonly PackQuestion[],
  checks: AnswerChecks = {},
): string[] {
  const problems: string[] = [];
  const refs = new Set(questions.map((q) => q.ref));
  for (const ref of Object.keys(checks)) {
    if (!refs.has(ref))
      problems.push(`${ref}: answer checks name a question that is not in the pack`);
  }
  for (const question of questions) {
    const own = checks[question.ref];
    const forms = builtInForms(question);
    const right = [...forms.right, ...(own?.right ?? [])];
    const wrong = [...forms.wrong, ...(own?.wrong ?? [])];
    const say = (problem: string) => problems.push(`${question.ref}: ${problem}`);
    for (const typed of right)
      if (!isCorrect(question, typed)) say(`"${typed}" is right but marked wrong`);
    for (const typed of wrong)
      if (isCorrect(question, typed)) say(`"${typed}" is wrong but marked right`);
    for (const problem of duplicateOptions(question)) say(problem);
  }
  return problems;
}
