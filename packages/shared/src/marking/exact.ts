// Marks an exact-form answer (such as `25π` or `2√3`) against its accepted forms: first as it is
// written, then by its maths (docs/adr/0145).

import { canonicalStatement } from './canonical.ts';
import { ExpressionError, parseStatement, type ReadOptions } from './expression.ts';
import { joinThousands } from './calculation.ts';
import { asksForUnit, exactKeyInTypedUnit, withStrictUnits } from './equal-units.ts';
import { isPlainListKey, isPlusMinusKey, readAndList, readPlusMinus } from './lists.ts';
import { isPointAnswer, readUnnamed } from './names.ts';
import { MAX_ANSWER_LENGTH, type AnswerForm, type ExactKey } from './schemas.ts';
import { cleanMathText, dropFinalFullStop, splitTrailingUnit } from './text.ts';
import { readValue, sameValue, someNode, type Value } from './values.ts';
import { TOO_LONG, type Verdict } from './verdict.ts';
import { formAskedFor, shownExpressions, takesEqualForms } from './wanted-form.ts';

export interface ExactOptions extends ReadOptions {
  caseSensitive?: boolean;
}

/**
 * The normal form of an exact answer: `25 × π`, `25pi` and `$25\pi$` all give `25*π`.
 * A full stop that ends the text is dropped (text.ts). Text that cannot be read as maths (a
 * coordinate, an inequality) falls back to its clean-up by `cleanMathText` (digits, dashes,
 * commas, primes), lower-cased, without spaces.
 */
export function normaliseExact(text: string, options: ExactOptions = {}): string {
  if (text.length > MAX_ANSWER_LENGTH) return text;
  const cased = options.caseSensitive ? text : text.toLowerCase();
  const input = dropFinalFullStop(cased.trim(), true);
  try {
    return canonicalStatement(parseStatement(input, options));
  } catch (error) {
    if (!(error instanceof ExpressionError)) throw error;
    return cleanMathText(input).replace(FALLBACK_SPACES, keepSpaceBeforeFraction);
  }
}

// Spaces and `$` go, except a space between a number and a fraction after it (`1 7/5` is not
// `17/5`, mixed.ts); a group of three digits there is a thousands space (`1 000/3`).
const FALLBACK_SPACES = /(\d)\s+(?=([\d.]+)\s*\/)|[\s$]/g;

function keepSpaceBeforeFraction(_: string, digit?: string, next?: string): string {
  if (digit === undefined) return '';
  return /^\d{3}$/.test(next ?? '') ? digit : `${digit} `;
}

/** True when the text reads as maths, so its normal form is not just the fallback. */
export function isReadableExpression(text: string): boolean {
  try {
    parseStatement(text);
    return true;
  } catch (error) {
    if (!(error instanceof ExpressionError)) throw error;
    return false;
  }
}

/** `stem` is the question's text: what it asks for and shows decides which forms are right. */
export function markExact(asked: ExactKey, typed: string, stem = ''): Verdict {
  const [key, text] = withStrictUnits(asked, typed);
  const plain = markInKeyUnit(key, text, stem);
  if (plain.correct || (key.unit_asked ?? asksForUnit(key.units, stem))) return plain;
  // An equal amount in another unit (docs/adr/0148); any other verdict stays as it was.
  const converted = exactKeyInTypedUnit(key, dropFinalFullStop(text.trim(), true));
  const again = converted ? markInKeyUnit(converted, text, stem) : plain;
  return again.correct || again.feedback === 'wrong_form' ? again : plain;
}

function markInKeyUnit(key: ExactKey, text: string, stem: string): Verdict {
  if (text.trim() === '') return { correct: false, feedback: 'no_answer', normalised: null };
  if (text.trim().length > MAX_ANSWER_LENGTH) return TOO_LONG;
  const trimmed = dropFinalFullStop(text.trim(), true);
  const options = {
    caseSensitive: key.case_sensitive === true,
    timesX: !key.accepted.some((form) => /x/i.test(form.replace(/\\times/g, ''))),
  };

  const { rest, unit } = key.units
    ? splitTrailingUnit(trimmed, key.units)
    : { rest: trimmed, unit: null };
  const normalise = (form: string) => normaliseExact(form, options);
  const accepted = new Set(key.accepted.map(normalise));
  const wantsPoint = key.accepted.some(isPointAnswer);
  const ways = readings(key.accepted, rest, wantsPoint, normalise);
  const form = key.form ?? formAskedFor({ type: 'exact', key }, stem);
  const asWritten = ways.find((way) => accepted.has(normalise(way)));
  const equal = asWritten === undefined ? equalReading(key, ways, options, form) : undefined;
  const read = asWritten ?? (equal && takesEqualAnswers(key, form, stem) ? equal : undefined);
  const answer = normalise(read ?? rest);
  const normalised = unit ? `${answer} ${unit}` : answer;
  const matches = read !== undefined;

  if (!matches && equal !== undefined)
    return { correct: false, feedback: 'wrong_form', normalised };
  if (!matches) {
    const readable = ways.some(
      (way) => isReadableExpression(way) || (wantsPoint && isPointAnswer(way)),
    );
    return { correct: false, feedback: readable ? 'incorrect' : 'invalid', normalised };
  }
  if (key.unit_required && unit === null)
    return { correct: false, feedback: 'missing_unit', normalised };
  return { correct: true, feedback: 'correct', normalised };
}

/** An accepted form or an answer by its maths, with the letters in the case the key compares. */
function valueOf(text: string, options: ExactOptions, joinDigits: boolean): Value | null {
  const cased = options.caseSensitive ? text : text.toLowerCase();
  return readValue(joinDigits ? joinThousands(cased) : cased, options);
}

/** True for a formula with π in it: a letter beside the π, not one that names the answer (`A =`). */
function isPiFormula(value: Value): boolean {
  if (value.k === 'list') return value.items.some(isPiFormula);
  const has = (isWanted: (letter: string) => boolean) =>
    someNode(value.expr, (node) => node.k === 'sym' && isWanted(node.v));
  return has((letter) => letter === 'π') && has((letter) => letter !== 'π');
}

/**
 * The first reading equal to an accepted form (docs/adr/0145), or undefined. In a formula 3.14,
 * 3.142 and 22/7 may stand for π, unless it is asked for in terms of π.
 */
function equalReading(
  key: ExactKey,
  ways: readonly string[],
  options: ExactOptions,
  form: AnswerForm | null,
): string | undefined {
  const joinDigits = !key.accepted.some((form) => /[,،]/.test(form));
  const wanted = key.accepted.flatMap((form) => valueOf(form, options, joinDigits) ?? []);
  return ways.find((way) => {
    const typed = valueOf(way, options, joinDigits);
    return (
      typed !== null &&
      wanted.some((value) =>
        sameValue(typed, value, form !== 'in_terms_of_pi' && isPiFormula(value)),
      )
    );
  });
}

/** False when the question asks for a form in words, or shows an expression equal to the key. */
function takesEqualAnswers(key: ExactKey, form: AnswerForm | null, stem: string): boolean {
  if (!takesEqualForms(form)) return false;
  const shown = shownExpressions(stem);
  return !key.accepted.some((form) => {
    const value = readValue(form.toLowerCase());
    const last = value?.k === 'list' ? value.items.at(-1) : value;
    return last && shown.some((expr) => sameValue({ k: 'one', expr }, last));
  });
}

/**
 * The ways an answer may be read, the text as typed first, then without its name or label
 * (`V = 144π`, `centre (3, 2)`, names.ts). Each is also read, for a ± key, as two values of
 * opposite sign (`8 or -8`) and, for a plain list key, with `and` as a comma (lists.ts).
 */
function readings(
  accepted: readonly string[],
  text: string,
  wantsPoint: boolean,
  normalise: (form: string) => string,
): string[] {
  const plusMinus = isPlusMinusKey(accepted, normalise);
  const plainList = isPlainListKey(accepted);
  return [text, readUnnamed(text, wantsPoint)].flatMap((way) => {
    if (way === null) return [];
    const list = plainList ? readAndList(way) : null;
    return [way, ...(plusMinus ? readPlusMinus(way, normalise) : []), ...(list ? [list] : [])];
  });
}
