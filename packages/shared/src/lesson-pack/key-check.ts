// The answer-key check of a lesson pack (W46, docs/LESSON_PACK.md, "Answer checks"). It runs every
// key of a pack through the marking engine, the way a pupil's answer is marked, so that a key the
// engine cannot read, a right answer it marks wrong or a wrong answer it marks right is found in
// review instead of by a child. CI runs it on every pack under content/ (content-keys.test.ts).

import { z } from 'zod';

import { checkQuestionFigures } from '../figures/pack-fields.ts';
import {
  asksForUnit,
  formAskedFor,
  hasOtherUnits,
  mark,
  normaliseExact,
} from '../marking/index.ts';
import type { ExactKey, NumericKey } from '../marking/index.ts';
import { checkKeypadAnswers } from './keypad-check.ts';
import { keyedNumberText } from './key-text.ts';
import type { LessonPack, LessonSkill, PackQuestion } from './pack.ts';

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

export { keyedNumberText } from './key-text.ts';

const UNICODE_MINUS = '−';

function isCorrect(question: PackQuestion, typed: string): boolean {
  const answer = question.type === 'mcq' ? { choice: typed } : { text: typed };
  return mark(question, question.answer_key, answer).isCorrect;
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

/** A question that asks for a form in words says so in its key too (`form`, docs/adr/0145). */
function checkAnswerForm(question: PackQuestion): string[] {
  if (question.type === 'mcq' || question.answer_key.form) return [];
  const asked =
    question.type === 'numeric'
      ? formAskedFor({ type: 'numeric', key: question.answer_key }, question.stem_md)
      : formAskedFor({ type: 'exact', key: question.answer_key }, question.stem_md);
  return asked ? [`the question asks for a form: add "form": "${asked}" to its answer_key`] : [];
}

/** A question that names the unit of its answer says so in its key too (docs/adr/0148). */
function checkUnitAsked(question: PackQuestion): string[] {
  if (question.type === 'mcq' || question.answer_key.unit_asked !== undefined) return [];
  return asksForUnit(question.answer_key.units, question.stem_md)
    ? ['the question names the unit of its answer: add "unit_asked": true to its answer_key']
    : [];
}

const NUMBER = /^(?:±|\+\/?-|[-−+])?\d{1,15}(?:\.\d{1,15})?$/;

/** An inequality sign, typed or in LaTeX; `=<` and `=>` are ways to type `≤` and `≥`. */
const INEQUALITY_SIGN = /<=|>=|=<|=>|[<>≤≥⩽⩾]|\\[lg]eq?/;

/** True for a solved inequality: `x > -4`, `7 >= x`, `-2 < x <= 4`: one letter, the rest numbers. */
function isSolvedInequality(item: string): boolean {
  const parts = item.split(INEQUALITY_SIGN).map((part) => part.trim());
  const letters = parts.filter((part) => /^[a-z]$/i.test(part));
  const bounds = parts.filter((part) => NUMBER.test(part.replace(/^\((.+)\)$/, '$1')));
  return letters.length === 1 && bounds.length > 0 && bounds.length === parts.length - 1;
}

/**
 * True for an answer of numbers only: `7`, `x = 7`, `7 = x`, `21, 14, 49`, `±9`, `x = 9 or x = -9`,
 * or an inequality solved to numbers, `x > -4`.
 */
function isNumbers(form: string): boolean {
  return form
    .split(/,|;| and | or /)
    .every(
      (item) =>
        NUMBER.test(item.replace(/^\s*[a-z]\s*=|=\s*[a-z]\s*$/i, '').trim()) ||
        isSolvedInequality(item),
    );
}

/** A pack with typed questions says what it teaches, so that no arithmetic lesson is forgotten. */
function checkSkillDeclared(pack: LessonPack): string[] {
  if (pack.lesson.skill || pack.questions.every((question) => question.type === 'mcq')) return [];
  return [
    'lesson.skill: say what the lesson teaches: ["arithmetic"] when working the number out is the skill, ["number_form"] when it is how a number is written, ["units"] when it is changing units, more than one, or [] when arithmetic is only a tool (docs/adr/0147)',
  ];
}

/**
 * What a lesson's `skill` asks of its keys (docs/adr/0147). In a lesson that teaches the arithmetic
 * a question whose answer is a number, a list of them or a solved inequality says `number`; in one that teaches a way
 * of writing numbers, a numeric key that takes fractions says how it is written.
 */
function checkSkill(question: PackQuestion, skills: readonly LessonSkill[]): string[] {
  if (question.type === 'mcq') return [];
  const problems: string[] = [];
  const isNumber = question.type === 'numeric' || question.answer_key.accepted.every(isNumbers);
  if (skills.includes('arithmetic') && isNumber && !question.answer_key.form)
    problems.push('the lesson teaches the arithmetic: add "form": "number" to its answer_key');
  if (skills.includes('number_form') && question.type === 'numeric') {
    const key = question.answer_key;
    const asksForm =
      /\bas an? (?:\w+ )?(?:fraction|mixed number|decimal)|simplest form|simplif|lowest terms/i.test(
        question.stem_md,
      );
    if (asksForm && key.allow_fraction && !key.written_as)
      problems.push(
        'the lesson teaches how the number is written: add "written_as" to its answer_key, such as ["mixed_number"]',
      );
  }
  const key = question.answer_key;
  if (
    skills.includes('units') &&
    hasOtherUnits(key.units) &&
    !(key.unit_asked && key.units_strict !== undefined)
  )
    problems.push(
      'the lesson teaches units: add "unit_asked": true to its answer_key, and "units_strict": true where it teaches the prefixes (ML is a megalitre), else false',
    );
  return problems;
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
 * with the same text, the reviewer's own `checks`, and that a right answer to each typed question
 * can be entered with the phone's answer keypad (keypad-check.ts, W180). A question's figure is
 * checked too: the key against its numbers, and its texts for overlaps (docs/adr/0135).
 */
export function checkPackKeys(pack: LessonPack, checks: AnswerChecks = {}): string[] {
  const skills = pack.lesson.skill ?? [];
  return [
    ...checkSkillDeclared(pack),
    ...checkQuestionKeys(pack.questions, checks),
    ...pack.questions.flatMap((question) =>
      checkSkill(question, skills).map((problem) => `${question.ref}: ${problem}`),
    ),
  ];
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
    for (const problem of checkAnswerForm(question)) say(problem);
    for (const problem of checkUnitAsked(question)) say(problem);
    for (const problem of checkQuestionFigures(question)) say(problem);
  }
  problems.push(...checkKeypadAnswers(questions));
  return problems;
}
