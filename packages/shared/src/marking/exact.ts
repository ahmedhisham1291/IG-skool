// Marks an exact-form answer (such as `25π` or `2√3`) against its accepted forms.

import { canonicalStatement } from './canonical.ts';
import { ExpressionError, parseStatement } from './expression.ts';
import { MAX_ANSWER_LENGTH, type ExactKey } from './schemas.ts';
import { splitTrailingUnit } from './text.ts';
import { TOO_LONG, type Verdict } from './verdict.ts';

export interface ExactOptions {
  caseSensitive?: boolean;
}

/**
 * The normal form of an exact answer: `25 × π`, `25pi` and `$25\pi$` all give `25*π`.
 * Text that cannot be read as maths falls back to lower-cased text without spaces.
 */
export function normaliseExact(text: string, options: ExactOptions = {}): string {
  if (text.length > MAX_ANSWER_LENGTH) return text;
  const input = options.caseSensitive ? text : text.toLowerCase();
  try {
    return canonicalStatement(parseStatement(input));
  } catch (error) {
    if (!(error instanceof ExpressionError)) throw error;
    return input.replace(FALLBACK_SPACES, keepSpaceBeforeFraction);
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
  const trimmed = text.trim();
  if (trimmed === '') return { correct: false, feedback: 'no_answer', normalised: null };
  if (trimmed.length > MAX_ANSWER_LENGTH) return TOO_LONG;
  const options = { caseSensitive: key.case_sensitive === true };

  const { rest, unit } = key.units
    ? splitTrailingUnit(trimmed, key.units)
    : { rest: trimmed, unit: null };
  const answer = normaliseExact(rest, options);
  const normalised = unit ? `${answer} ${unit}` : answer;
  const matches = key.accepted.some((form) => normaliseExact(form, options) === answer);

  if (!matches) {
    const feedback = isReadableExpression(rest) ? 'incorrect' : 'invalid';
    return { correct: false, feedback, normalised };
  }
  if (key.unit_required && unit === null)
    return { correct: false, feedback: 'missing_unit', normalised };
  return { correct: true, feedback: 'correct', normalised };
}
