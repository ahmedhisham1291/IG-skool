// Marks an exact-form answer (such as `25π` or `2√3`) against its accepted forms.

import { canonicalStatement } from './canonical.ts';
import { ExpressionError, parseStatement } from './expression.ts';
import { isPlainListKey, isPlusMinusKey, readAndList, readPlusMinus } from './lists.ts';
import { isPointAnswer, readUnnamed } from './names.ts';
import { MAX_ANSWER_LENGTH, type ExactKey } from './schemas.ts';
import { cleanMathText, dropFinalFullStop, splitTrailingUnit } from './text.ts';
import { TOO_LONG, type Verdict } from './verdict.ts';

export interface ExactOptions {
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
    return canonicalStatement(parseStatement(input));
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

export function markExact(key: ExactKey, text: string): Verdict {
  if (text.trim() === '') return { correct: false, feedback: 'no_answer', normalised: null };
  if (text.trim().length > MAX_ANSWER_LENGTH) return TOO_LONG;
  const trimmed = dropFinalFullStop(text.trim(), true);
  const options = { caseSensitive: key.case_sensitive === true };

  const { rest, unit } = key.units
    ? splitTrailingUnit(trimmed, key.units)
    : { rest: trimmed, unit: null };
  const normalise = (form: string) => normaliseExact(form, options);
  const accepted = new Set(key.accepted.map(normalise));
  const wantsPoint = key.accepted.some(isPointAnswer);
  const ways = readings(key.accepted, rest, wantsPoint, normalise);
  const read = ways.find((way) => accepted.has(normalise(way)));
  const answer = normalise(read ?? rest);
  const normalised = unit ? `${answer} ${unit}` : answer;
  const matches = read !== undefined;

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
