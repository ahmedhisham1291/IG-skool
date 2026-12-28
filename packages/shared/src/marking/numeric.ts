// Marks a numeric answer against a numeric key.

import {
  nearlyEqual,
  parseDecimal,
  parseFraction,
  roundToDecimalPlaces,
  roundToSigFigs,
} from './numbers.ts';
import type { ParsedNumber } from './numbers.ts';
import { toAsciiDigits } from '../digits.ts';
import { hasThreeFigures, readNumberText } from './labels.ts';
import { type Calculation, calculate, readCalculation } from './calculation.ts';
import {
  amountInKeyUnit,
  asksForUnit,
  numericKeyInTypedUnit,
  withStrictUnits,
} from './equal-units.ts';
import { isOpposite, splitComparative } from './comparative.ts';
import { MAX_ANSWER_LENGTH, type NumericKey } from './schemas.ts';
import { cleanMathText, dropFinalFullStop, splitLeadingUnit, splitTrailingUnit } from './text.ts';
import { TOO_LONG, type Verdict } from './verdict.ts';
import { formAskedFor, givenPi, shownExpressions, takesEqualForms } from './wanted-form.ts';

/** `stem` is the question's text: what it asks for and shows decides which calculations are right. */
export function markNumeric(key: NumericKey, text: string, stem = ''): Verdict {
  const plain = markNumericAsTyped(key, text, stem);
  // A key that lists the stem's comparative words (adr 0119) also reads "4 more" and "4 more
  // players"; the answer is first marked as typed, so nothing that is right as typed changes.
  if (!key.comparatives || plain.correct) return plain;
  if (plain.feedback !== 'wrong_unit' && plain.feedback !== 'invalid') return plain;
  const split = splitComparative(toAsciiDigits(dropFinalFullStop(text.trim(), true)));
  if (!split) return plain;
  const listed = key.comparatives.includes(split.word);
  if (!listed && !isOpposite(split.word, key.comparatives)) return plain;
  // No sign before the number: "-5 more" says neither 5 nor -5 clearly. The head is read after
  // the common clean-up, so every dash it reads as a minus counts here too.
  const signed = /^[^\d]*[-±]/.test(cleanMathText(split.head));
  const again = signed ? null : markWithoutWord(key, split.head, split.tail, stem);
  if (!again) return (listed && markWrongNumber(key, split.head, split.tail, stem)) || plain;
  // The opposite word ("4 fewer" where the stem asks how many more) is a wrong statement.
  if (!listed) {
    return again.correct
      ? { correct: false, feedback: 'incorrect', normalised: again.normalised }
      : plain;
  }
  return again.correct || again.feedback !== 'invalid' ? again : plain;
}

/**
 * The answer marked without its comparative word, or null when what follows the word could change
 * the number: then the number before the word must already be right on its own, so no form of a
 * number after it ("4 more 500", "1 more ×10^3", "37 more ½") is ever joined to it.
 */
function markWithoutWord(
  key: NumericKey,
  head: string,
  tail: string,
  stem: string,
): Verdict | null {
  if (tail === '') return markNumericAsTyped(key, head, stem);
  if (!markNumericAsTyped({ ...key, unit_required: false }, head, stem).correct) return null;
  return markNumericAsTyped(key, `${head} ${tail}`, stem);
}

/**
 * `incorrect` for a wrong number with the question's own word and unit ("37 more girls" for 36),
 * where "wrong unit" would send the pupil to the wrong place; null for anything else.
 */
function markWrongNumber(
  key: NumericKey,
  head: string,
  tail: string,
  stem: string,
): Verdict | null {
  const units = key.units ?? [];
  if (tail !== '' && splitTrailingUnit(`1 ${tail}`, units).rest !== '1') return null;
  const number = markNumericAsTyped({ ...key, unit_required: false }, head, stem);
  return number.feedback === 'incorrect' ? number : null;
}

/** The engine before adr 0119: the answer as typed, with no comparative word read. */
export function markNumericAsTyped(asked: NumericKey, typed: string, stem = ''): Verdict {
  const [key, text] = withStrictUnits(asked, typed);
  const plain = markInKeyUnit(key, text, stem);
  if (plain.correct || (key.unit_asked ?? asksForUnit(key.units, stem))) return plain;
  // An equal amount in another unit (docs/adr/0148); any other verdict stays as it was.
  const amount = dropFinalFullStop(readNumberText(key, text.trim()), true);
  const value = expectedValue(key);
  const converted = numericKeyInTypedUnit(key, amount, value);
  const again = converted && markInKeyUnit(converted, text, stem);
  if (again?.correct || again?.feedback === 'wrong_form') return again;
  const own = amountInKeyUnit(key, amount);
  if (own === null) return plain;
  const normalised = compact(amount);
  const unrounded = { ...key, value, sig_figs: undefined, decimal_places: undefined };
  if (!converted && markInKeyUnit(unrounded, own, stem).correct)
    return { correct: true, feedback: 'correct', normalised };
  // The right amount at another rounding is judged as it would be in the key's own unit.
  return markInKeyUnit(key, own, stem).feedback === 'precision'
    ? { correct: false, feedback: 'precision', normalised }
    : plain;
}

function markInKeyUnit(key: NumericKey, text: string, stem: string): Verdict {
  if (text.trim() === '') return { correct: false, feedback: 'no_answer', normalised: null };
  if (text.trim().length > MAX_ANSWER_LENGTH) return TOO_LONG;
  // Arabic-Indic and Persian digits become 0-9 before the readers of a key's `kind` see them.
  const trimmed = toAsciiDigits(dropFinalFullStop(text.trim(), false));

  const units = key.units ?? [];
  const number = readNumberText(key, trimmed);
  let { rest, unit } = splitLeadingUnit(number, units);
  if (unit === null) ({ rest, unit } = splitTrailingUnit(number, units));

  const allowFraction = key.allow_fraction === true;
  const parsed = parseDecimal(rest) ?? (allowFraction ? parseFraction(rest) : null);
  if (!parsed) {
    const worked = markCalculation(key, rest, unit, stem);
    if (worked) return worked;
    const fraction = parseFraction(rest);
    if (fraction)
      return {
        correct: false,
        feedback: 'incorrect',
        normalised: fraction.normalised ?? compact(rest),
      };
    const feedback = hasUnknownUnit(rest, allowFraction) ? 'wrong_unit' : 'invalid';
    return { correct: false, feedback, normalised: null };
  }

  const written = parsed.normalised ?? compact(rest);
  const normalised = unit ? `${written} ${unit}` : written;
  const valueFeedback = checkValue(key, parsed);
  if (valueFeedback !== 'correct') return { correct: false, feedback: valueFeedback, normalised };
  if (!isWrittenAs(key, parsed)) return { correct: false, feedback: 'wrong_form', normalised };
  if (key.kind === 'bearing' && !hasThreeFigures(rest))
    return { correct: false, feedback: 'wrong_form', normalised };
  if (key.unit_required && unit === null)
    return { correct: false, feedback: 'missing_unit', normalised };
  return { correct: true, feedback: 'correct', normalised };
}

/** False when the key names how the number is written and it is written another way. */
function isWrittenAs(key: NumericKey, { written, value }: ParsedNumber): boolean {
  // A whole number has no other way to be written.
  if (!key.written_as || (written === 'decimal' && Number.isInteger(value))) return true;
  // A fraction in its lowest terms is a fraction too.
  return (
    key.written_as.includes(written) ||
    (written === 'simplest_fraction' && key.written_as.includes('fraction'))
  );
}

/**
 * A calculation equal to the value is right (docs/adr/0145), unless the question asks for a form in
 * words or shows a calculation with that value, which it wants worked out. Null when the text is no
 * calculation, or is a plain fraction with another value.
 */
function markCalculation(
  key: NumericKey,
  text: string,
  unit: string | null,
  stem: string,
): Verdict | null {
  const pi = givenPi(stem) ?? undefined;
  const typed = readCalculation(text, pi);
  if (!typed) return null;
  const written = parseFraction(text)?.normalised ?? compact(text);
  const normalised = unit ? `${written} ${unit}` : written;
  const feedback = checkCalculation(key, typed);
  if (feedback === 'incorrect')
    return typed.isFraction ? null : { correct: false, feedback, normalised };
  const asked =
    key.kind === 'bearing' ||
    key.written_as !== undefined ||
    !takesEqualForms(key.form ?? formAskedFor({ type: 'numeric', key }, stem)) ||
    shownExpressions(stem).some((shown) => {
      const value = calculate(shown, pi);
      return value !== null && checkCalculation(key, value) !== 'incorrect';
    });
  if (asked) return { correct: false, feedback: 'wrong_form', normalised };
  if (feedback !== 'correct') return { correct: false, feedback, normalised };
  if (key.unit_required && unit === null)
    return { correct: false, feedback: 'missing_unit', normalised };
  return { correct: true, feedback, normalised };
}

/**
 * Where a rounding is asked the calculation must come to a number with no more places than that:
 * 3.14 × 5 × 5 is 78.5, while π × 5² still has to be rounded. A sum is right only when its own
 * value is: with 3.14 for π it is judged as its result typed alone would be.
 */
function checkCalculation(
  key: NumericKey,
  typed: Calculation,
): 'correct' | 'incorrect' | 'precision' {
  const expected = expectedValue(key);
  const rounded = (value: number) => expectedValue({ ...key, value });
  if (key.sig_figs === undefined && key.decimal_places === undefined)
    return withinTolerance(key, typed.value, expected) ? 'correct' : 'incorrect';
  const isRounded = typed.exact && nearlyEqual(rounded(typed.value), typed.value);
  if (isRounded) return withinTolerance(key, typed.value, expected) ? 'correct' : 'incorrect';
  return nearlyEqual(rounded(typed.value), expected) ? 'precision' : 'incorrect';
}

function checkValue(key: NumericKey, answer: ParsedNumber): Verdict['feedback'] {
  const expected = expectedValue(key);
  const precisionAsked = key.sig_figs !== undefined || key.decimal_places !== undefined;
  if (withinTolerance(key, answer.value, expected)) {
    return !precisionAsked || hasRequestedPrecision(key, answer) ? 'correct' : 'precision';
  }
  if (precisionAsked && !answer.isFraction && closeToUnrounded(key.value, answer))
    return 'precision';
  // A fraction whose value rounds to the expected answer is right but not in the asked form.
  if (
    precisionAsked &&
    answer.isFraction &&
    nearlyEqual(expectedValue({ ...key, value: answer.value }), expected)
  )
    return 'precision';
  return 'incorrect';
}

/** Fractions with a denominator up to this are what a rounded key may stand for. */
const ROUNDED_KEY_MAX_DENOMINATOR = 20;

/**
 * True when the value looks like a simple fraction rounded to 3 or more decimal places, such as
 * 0.333 or 0.142857 for 1/3 and 1/7.
 */
export function looksRounded(value: number): boolean {
  const written = String(Math.abs(value));
  if (written.includes('e')) return false;
  const places = written.split('.')[1]?.length ?? 0;
  if (places < 3) return false;
  for (let q = 2; q <= ROUNDED_KEY_MAX_DENOMINATOR; q++) {
    const fraction = Math.round(value * q) / q;
    if (!nearlyEqual(fraction, value) && nearlyEqual(roundToDecimalPlaces(fraction, places), value))
      return true;
  }
  return false;
}

/**
 * True when a key accepts fractions, asks for no precision and has no tolerance, but its value
 * looks rounded: the exact fraction (1/3 for 0.333333) would then be marked wrong. The question
 * editor and the lesson pack refuse such a key until it has a tolerance.
 */
export function roundedKeyNeedsTolerance(key: NumericKey): boolean {
  return (
    key.allow_fraction === true &&
    key.tolerance === undefined &&
    key.sig_figs === undefined &&
    key.decimal_places === undefined &&
    looksRounded(key.value)
  );
}

function expectedValue(key: NumericKey): number {
  if (key.sig_figs !== undefined) return roundToSigFigs(key.value, key.sig_figs);
  if (key.decimal_places !== undefined) return roundToDecimalPlaces(key.value, key.decimal_places);
  return key.value;
}

function withinTolerance(key: NumericKey, actual: number, expected: number): boolean {
  if (nearlyEqual(actual, expected)) return true;
  const tol = key.tolerance;
  if (!tol) return false;
  const allowed = 'abs' in tol ? tol.abs : tol.rel * Math.abs(expected);
  return Math.abs(actual - expected) <= allowed * (1 + 1e-12);
}

function hasRequestedPrecision(key: NumericKey, answer: ParsedNumber): boolean {
  if (answer.isFraction) return false;
  if (key.sig_figs !== undefined) {
    if (answer.value === 0) return true;
    return answer.sigFigs.min <= key.sig_figs && key.sig_figs <= answer.sigFigs.max;
  }
  return answer.decimalPlaces === key.decimal_places;
}

/** True when the answer is the exact value written to some other precision (a rounding slip). */
function closeToUnrounded(value: number, answer: ParsedNumber): boolean {
  if (answer.value === 0) return false;
  const lastPlace =
    answer.decimalPlaces > 0
      ? 10 ** -answer.decimalPlaces
      : 10 ** (Math.floor(Math.log10(Math.abs(answer.value))) - answer.sigFigs.min + 1);
  return Math.abs(answer.value - value) <= lastPlace / 2 + 1e-12 * Math.abs(value);
}

/** True when the text is a number followed by letters that are not an accepted unit. */
function hasUnknownUnit(text: string, allowFraction: boolean): boolean {
  const trimmed = cleanMathText(text);
  let start = 0;
  while (start < trimmed.length && NUMBER_CHARS.has(trimmed[start] as string)) start++;
  if (start === 0 || start === trimmed.length) return false;
  const head = trimmed.slice(0, start).trim();
  if (!/[\d)]$/.test(head)) return false;
  return parseDecimal(head) !== null || (allowFraction && parseFraction(head) !== null);
}

/** Characters a written number can contain before its unit. */
const NUMBER_CHARS = new Set('0123456789 .,+-*/^()');

function compact(text: string): string {
  return cleanMathText(text)
    .replace(/[\s,]/g, '')
    .replace(/^([+-]?)\./, (_, sign: string) => `${sign}0.`);
}
