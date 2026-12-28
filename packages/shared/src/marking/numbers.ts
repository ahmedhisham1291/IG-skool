// Reading numbers as pupils write them, and rounding as taught in school (half away from zero).

import { isProperFraction, mixedValue } from './mixed.ts';
import { MAX_ANSWER_LENGTH, type WrittenForm } from './schemas.ts';
import { cleanMathText } from './text.ts';

/** A number read from an answer, with the precision it was written to. */
export interface ParsedNumber {
  value: number;
  /** Significant figures shown. `min` and `max` differ only for integers ending in zeros (`1200`: 2 to 4). */
  sigFigs: { min: number; max: number };
  /** Decimal places shown (`0.40`: 2, `1.2e3`: 0). */
  decimalPlaces: number;
  /** True when written as a fraction (`2/5`) or a mixed number (`1 3/5`). */
  isFraction: boolean;
  /** How it was written; `simplest_fraction` is a fraction in its lowest terms. */
  written: WrittenForm;
  /** The normal form to show back, when one is needed: `1 3/5` keeps its space. */
  normalised?: string;
}

// Digits grouped in threes by spaces: `1 240`.
const SPACED = String.raw`\d{1,3}(?: \d{3})+`;
const DIGITS = String.raw`(?:\d{1,3}(?:,\d{3})+|${SPACED}|\d+)`;
// A point with no digits after it (`5.`) is allowed; it makes the zeros before it significant.
const MANTISSA = String.raw`(${DIGITS})?(?:(\.)(\d*))?`;
const E_NOTATION = String.raw`[eE]([+-]?\d+)`;
// These patterns run on text from cleanMathText, where spaces are single, so ` ?` is enough and
// no two repeats can overlap. Every pattern is anchored at both ends.
const TIMES_TEN = String.raw` ?[*xX] ?10 ?\^ ?[({]? ?([+-]?\d+) ?[)}]?`;
const DECIMAL_RE = new RegExp(String.raw`^([+-])? ?${MANTISSA}(?:${E_NOTATION}|${TIMES_TEN})?$`);
const FRACTION_RE = /^([+-])?\(?(\d+)\/(\d+)\)?$/;
const LATEX_FRACTION_RE = /^([+-])?\\[dt]?frac\{(\d+)\}\{(\d+)\}$/;
// A mixed number (mixed.ts), on text from cleanMathText: `1 3/5`, `-1 3/5`, `(1 3/5)`.
const MIXED_RE = /^([+-])? ?\(?(\d+) (\d+) ?\/ ?(\d+)\)?$/;
// `1\frac{3}{5}`, on text without spaces.
const LATEX_MIXED_RE = /^([+-])?(\d+)\\[dt]?frac\{(\d+)\}\{(\d+)\}$/;

/**
 * Reads a plain number: `-0.4`, `.4`, `5.`, `1,200`, `1.2e3`, `1.2 × 10^3`, `1.2×10⁻³`, and one
 * such number in one pair of brackets, `(-5)`. Null when it is not one.
 */
export function parseDecimal(text: string): ParsedNumber | null {
  if (text.length > MAX_ANSWER_LENGTH) return null;
  const s = unwrapBrackets(cleanMathText(text));
  const m = DECIMAL_RE.exec(s);
  if (!m) return null;
  const [, sign, intRaw, point, frac, expE, expTen] = m;
  if (intRaw === undefined && !frac) return null;
  const intDigits = (intRaw ?? '').replace(/[, ]/g, '');
  const fracDigits = frac ?? '';
  const exponent = Number(expE ?? expTen ?? '0');
  const value = Number(
    `${sign === '-' ? '-' : ''}${intDigits || '0'}.${fracDigits || '0'}e${exponent}`,
  );
  if (!Number.isFinite(value)) return null;
  return {
    value: Object.is(value, -0) ? 0 : value,
    sigFigs: countSigFigs(intDigits, fracDigits, point !== undefined),
    decimalPlaces: Math.max(0, fracDigits.length - exponent),
    isFraction: false,
    written: 'decimal',
  };
}

// Not after or before other digits (`0.5 100`, `1 240 50`), and not in a power (`2^3 100`).
const SPACED_IN_SUM = new RegExp(String.raw`(?<![\d.] ?|\^[ ({+-]{0,4})${SPACED}(?! ?\d)`, 'g');
// The whole number under a fraction sign, unless its own digits are grouped (`/1 500`).
const DENOMINATOR_RE = /^ ?\/ ?(?:\( ?(\d+) ?\)|(\d+)(?!\d| \d{3}(?!\d)))/;

/**
 * `1,200` and `1 200` → `1200` for every number of a sum, on text from cleanMathText. A space
 * groups digits as it does in a number typed alone, so never before the numerator of a proper
 * fraction: `1 100/200` is a mixed number, `2 400/2` is 2400/2 (docs/adr/0145, addendum).
 */
export function joinThousands(clean: string): string {
  return clean
    .replace(/(\d),(?=\d{3}(?!\d))/g, '$1')
    .replace(SPACED_IN_SUM, (run: string, at: number, all: string) => {
      const under = DENOMINATOR_RE.exec(all.slice(at + run.length));
      const den = under?.[1] ?? under?.[2];
      return den !== undefined && isProperFraction(run.slice(-3), den)
        ? run
        : run.replace(/ /g, '');
    });
}

/** `(-5)` → `-5`: the inside of one pair of brackets around the whole text, when it holds no other. */
function unwrapBrackets(s: string): string {
  if (!s.startsWith('(') || !s.endsWith(')')) return s;
  const inside = s.slice(1, -1);
  return inside.includes('(') || inside.includes(')') ? s : inside.trim();
}

/**
 * Reads `a/b`, `(a/b)` or `\frac{a}{b}` with whole a and b, or a mixed number `1 3/5` or
 * `1\frac{3}{5}` (mixed.ts). Null when it is not one.
 */
export function parseFraction(text: string): ParsedNumber | null {
  if (text.length > MAX_ANSWER_LENGTH) return null;
  const clean = cleanMathText(text);
  const mixed = parseMixed(clean);
  if (mixed !== undefined) return mixed;
  const s = clean.replace(/ /g, '');
  const latexMixed = LATEX_MIXED_RE.exec(s);
  if (latexMixed) {
    const [, sign, whole = '', num = '', den = ''] = latexMixed;
    return isProperFraction(num, den)
      ? fractionNumber(mixedValue(sign === '-', whole, num, den), 'mixed_number')
      : null;
  }
  const m = FRACTION_RE.exec(s) ?? LATEX_FRACTION_RE.exec(s);
  if (!m) return null;
  const den = Number(m[3]);
  if (den === 0) return null;
  const value = (m[1] === '-' ? -1 : 1) * (Number(m[2]) / den);
  return fractionNumber(value, isLowest(m[2] ?? '', m[3] ?? '') ? 'simplest_fraction' : 'fraction');
}

/**
 * Reads `whole num/den` with a space after the whole number. A proper fraction makes a mixed
 * number. Otherwise the space is a thousands space only when it groups digits in threes (`1 000/3`
 * stays 1000/3, read by the caller: undefined); any other such text is no number (`1 7/5`: null).
 */
function parseMixed(clean: string): ParsedNumber | null | undefined {
  const m = MIXED_RE.exec(clean);
  if (!m) return undefined;
  const [, sign, whole = '', num = '', den = ''] = m;
  if (isProperFraction(num, den)) {
    const written = `${sign === '-' ? '-' : ''}${whole} ${num}/${den}`;
    const value = mixedValue(sign === '-', whole, num, den);
    return { ...fractionNumber(value, 'mixed_number'), normalised: written };
  }
  return whole.length <= 3 && num.length === 3 ? undefined : null;
}

/** True when no whole number above 1 divides both. */
function isLowest(num: string, den: string): boolean {
  let [a, b] = [BigInt(num), BigInt(den)];
  while (b !== 0n) [a, b] = [b, a % b];
  return a === 1n;
}

function fractionNumber(value: number, written: WrittenForm): ParsedNumber {
  return {
    value: Object.is(value, -0) ? 0 : value,
    sigFigs: { min: 1, max: 15 },
    decimalPlaces: 0,
    isFraction: true,
    written,
  };
}

/**
 * Counts the significant figures of a written number from its digits before and after the point.
 * A point shown with no digits after it (`50.`) makes the zeros before it significant.
 */
export function countSigFigs(
  intDigits: string,
  fracDigits: string,
  pointShown = false,
): { min: number; max: number } {
  const all = trimLeadingZeros(intDigits + fracDigits);
  if (all === '') {
    const shown = Math.max(1, fracDigits.length);
    return { min: shown, max: shown };
  }
  if (fracDigits.length > 0 || pointShown) return { min: all.length, max: all.length };
  return { min: trimTrailingZeros(all).length, max: all.length };
}

/** `'00120'` → `'120'`, by a plain scan. */
export function trimLeadingZeros(digits: string): string {
  let start = 0;
  while (digits[start] === '0') start++;
  return digits.slice(start);
}

/** `'1200'` → `'12'`, by a plain scan (a `0+$` pattern backtracks on long runs of zeros). */
export function trimTrailingZeros(digits: string): string {
  let end = digits.length;
  while (end > 0 && digits[end - 1] === '0') end--;
  return digits.slice(0, end);
}

/** Rounds half away from zero to `places` decimal places; negative places round to tens, hundreds... */
export function roundToDecimalPlaces(value: number, places: number): number {
  if (!Number.isFinite(value) || value === 0) return value;
  const sign = value < 0 ? -1 : 1;
  const shifted = shift(Math.abs(value), places);
  const rounded = shift(Math.round(shifted), -places);
  return sign * rounded;
}

/** Rounds half away from zero to `figures` significant figures. */
export function roundToSigFigs(value: number, figures: number): number {
  if (!Number.isFinite(value) || value === 0) return value;
  const magnitude = Math.floor(Math.log10(Math.abs(value)));
  let rounded = roundToDecimalPlaces(value, figures - 1 - magnitude);
  // log10 can be one off near powers of ten; recheck the magnitude after rounding.
  const after = Math.floor(Math.log10(Math.abs(rounded)));
  if (after > magnitude) rounded = roundToDecimalPlaces(value, figures - 1 - after);
  return rounded;
}

/** Multiplies by 10^places through the decimal text, so 1.005 shifted by 2 is exactly 100.5. */
function shift(value: number, places: number): number {
  const [mantissa, exp] = String(value).split('e');
  return Number(`${mantissa}e${Number(exp ?? '0') + places}`);
}

/** True when `a` and `b` are equal up to floating point noise. */
export function nearlyEqual(a: number, b: number): boolean {
  return Math.abs(a - b) <= 1e-12 * Math.max(1, Math.abs(a), Math.abs(b));
}
