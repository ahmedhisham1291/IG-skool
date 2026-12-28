// What form a question asks its answer to have (docs/adr/0145). Two things only hold back an answer
// that is equal to the key: words in the question that ask for a form ("simplify", "as a
// fraction"), and a question that shows the expression itself, which is then not an answer to it.

import { hasOperation } from './calculation.ts';
import type { Expr } from './expression.ts';
import type { AnswerForm, ExactKey, NumericKey } from './schemas.ts';
import { cleanMathText, unwrapTextCommands } from './text.ts';
import { readValue, splitOutside } from './values.ts';

const EQUAL_FORMS: ReadonlySet<AnswerForm> = new Set(['in_terms_of_pi', 'formula']);

/** True when any expression equal to the key has the form asked for. */
export function takesEqualForms(form: AnswerForm | null): boolean {
  return form === null || EQUAL_FORMS.has(form);
}

const SIMPLEST = /simplif|simplest|as simply|short expression|\by ?= ?mx/i;
const FORMULA = /formula|expression|function|equation|rearrange|the subject|th\$? term/i;

function numericForm(stem: string): AnswerForm | null {
  if (/standard form/i.test(stem)) return 'standard_form';
  if (/ordinary number|as an? (?:whole|single) number/i.test(stem)) return 'number';
  // "as a fraction or a decimal" leaves the form open.
  if (/as an? [^.]*\bor an? /i.test(stem)) return null;
  if (/as an? (?:\w+ )?decimal/i.test(stem)) return 'decimal';
  if (/as an? (?:\w+ )?(?:fraction|mixed number)/i.test(stem)) return 'fraction';
  return null;
}

/** The form of an exact key: from the words first, then from what its first accepted form is. */
function exactForm(key: ExactKey, stem: string): AnswerForm | null {
  const first = cleanMathText(key.accepted[0] as string);
  const value = first.includes('=') ? first.slice(first.lastIndexOf('=') + 1).trim() : first;
  if (/^[^(]*:/.test(value)) return 'ratio';
  const maths = value.replace(/sqrt|cbrt/g, '√').replace(/\bpi|pi\b|π/g, 'π');
  const letters = /\p{L}/u.test(maths.replaceAll('π', ''));
  if (letters || maths.includes('π')) {
    if (/factoris/i.test(stem)) return 'factorised';
    if (/expand|multiply out/i.test(stem)) return 'expanded';
    if (/single power|index (?:form|notation)|as a power/i.test(stem)) return 'power';
    if (SIMPLEST.test(stem)) return 'simplest';
    if (/in terms of \$?(?:\\pi|π|pi\b)/i.test(stem)) return 'in_terms_of_pi';
    return letters && FORMULA.test(stem) ? 'formula' : null;
  }
  // A key of numbers only that is not one number: writing it that way is the question.
  if (/,/.test(value)) return null;
  if (/√/.test(maths)) return 'simplest';
  if (/\*10\^/.test(maths)) return 'standard_form';
  if (/[\^*]/.test(maths)) return maths.includes('^') ? 'power' : 'calculation';
  if (maths.includes('/')) return 'fraction';
  return null;
}

/** The form the words of a question and the shape of its key ask for; null for any equal answer. */
export function formAskedFor(
  question: { type: 'numeric'; key: NumericKey } | { type: 'exact'; key: ExactKey },
  stem: string,
): AnswerForm | null {
  return question.type === 'numeric' ? numericForm(stem) : exactForm(question.key, stem);
}

const RUN = /[\d.\s+\-*/^()√π]+/g;

/** A run of signs and numbers without the signs a sentence leaves at its ends (`3-` of `3-digit`). */
function trimRun(run: string): string {
  let [start, end] = [0, run.length];
  while (start < end && ' .+*/^)'.includes(run[start] as string)) start++;
  while (end > start && ' .+-*/^(√'.includes(run[end - 1] as string)) end--;
  return run.slice(start, end);
}

/** Every expression with something to work out that the question's text shows. */
export function shownExpressions(stem: string): Expr[] {
  const text = unwrapTextCommands(stem)
    .replace(/\{,\}/g, '')
    .replace(/\\(?:approx|to|Rightarrow)(?![a-zA-Z])/g, '=')
    .replace(/\\(?:quad|qquad|displaystyle)(?![a-zA-Z])/g, ' ');
  const typeset = text.split('$').filter((_, i) => i % 2 === 1);
  const pieces = typeset.flatMap((part) => splitOutside(cleanMathText(part))?.items ?? []);
  const runs = [...cleanMathText(text).matchAll(RUN)].map((m) => trimRun(m[0]));
  return [...new Set([...pieces, ...runs])].flatMap((piece) => {
    const value = readValue(piece);
    return value?.k === 'one' && hasOperation(value.expr) ? [value.expr] : [];
  });
}

/** The value of π the question gives (`Use $\pi = 3.14$`), or null. */
export function givenPi(stem: string): number | null {
  const m = /(?:\\pi|π) ?\$? ?(?:=|\\approx|≈) ?\$? ?(3\.\d+|\\d?frac\{22\}\{7\}|22\/7)/.exec(stem);
  if (!m) return null;
  return m[1]?.startsWith('3') ? Number(m[1]) : 22 / 7;
}
