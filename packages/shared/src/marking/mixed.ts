// The one rule for a mixed number (W98), shared by the numeric and exact parsers.
//
// Pupils write a mixed number as a whole number, a space and a fraction: `1 3/5` is one and three
// fifths (8/5), and `-1 3/5` is minus all of it (-8/5). LaTeX writes it `1\frac{3}{5}`. The
// fraction must be proper (0 < numerator < denominator); `1 3/5` is never read as 13/5.
// A vulgar-fraction character after a whole number is the same mixed number (W111): `1½` and
// `1 ½` are `1 1/2`, never 1 × ½; alone, `½` is `(1/2)`.

/** The vulgar-fraction characters the engine reads, as `a/b`. */
export const VULGAR_FRACTIONS: Readonly<Record<string, string>> = {
  '½': '1/2',
  '⅓': '1/3',
  '⅔': '2/3',
  '¼': '1/4',
  '¾': '3/4',
  '⅕': '1/5',
  '⅖': '2/5',
  '⅗': '3/5',
  '⅘': '4/5',
  '⅙': '1/6',
  '⅚': '5/6',
  '⅛': '1/8',
  '⅜': '3/8',
  '⅝': '5/8',
  '⅞': '7/8',
};

const VULGAR = '[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]';
// One digit, any spaces, the character: linear, as only the last digit of a run starts a match
// that can succeed and the spaces after it are scanned once.
const AFTER_DIGIT = new RegExp(String.raw`(\d)\s*(${VULGAR})`, 'g');
const ALONE = new RegExp(VULGAR, 'g');

/** True when the digits that end just before `end` are a whole number, not decimals (`2.5`). */
function endsWholeNumber(s: string, end: number): boolean {
  let i = end;
  while (i > 0 && /\d/.test(s[i - 1] as string)) i--;
  return s[i - 1] !== '.';
}

/**
 * Spells vulgar fractions out for the parsers: after a whole number as the fraction of a mixed
 * number, `2⅓` → `2 1/3` (read then like `2 1/3` everywhere), and otherwise in brackets,
 * `½x` → `(1/2)x`. After decimals (`2.5½`) the character stays a factor, as before.
 */
export function spellVulgarFractions(s: string): string {
  const mixed = s.replace(AFTER_DIGIT, (match: string, digit: string, ch: string, at: number) =>
    endsWholeNumber(s, at + 1) ? `${digit} ${VULGAR_FRACTIONS[ch] ?? ch}` : match,
  );
  return mixed.replace(ALONE, (ch) => `(${VULGAR_FRACTIONS[ch] ?? ch})`);
}

/** `'007'` → `'7'`: the digits without leading zeros, `'0'` when nothing is left. */
function stripZeros(digits: string): string {
  let start = 0;
  while (start < digits.length - 1 && digits[start] === '0') start++;
  return digits.slice(start);
}

/** True when the digit strings `num` and `den` make a proper fraction: 0 < num < den. */
export function isProperFraction(num: string, den: string): boolean {
  const a = stripZeros(num);
  const b = stripZeros(den);
  if (a === '0') return false;
  if (a.length !== b.length) return a.length < b.length;
  return a < b;
}

/** The value of the mixed number `whole num/den`, negative when `negative`. */
export function mixedValue(negative: boolean, whole: string, num: string, den: string): number {
  const value = Number(whole) + Number(num) / Number(den);
  return negative ? -value : value;
}

/** The token fields the expression parser's tokens share (expression.ts). */
export interface MixedToken {
  t: string;
  v: string;
  whole?: boolean;
}

/** Tokens a mixed number may follow; anything else keeps the old reading. */
export const MIXED_MAY_FOLLOW = new Set(['+', '-', '±', '*', '(', '[', '=', ',', ':', ';']);

const FRACTION_SHAPES = [
  ['num', '/', 'num'],
  ['frac', '(', 'num', ')', '(', 'num', ')'],
] as const;

/** The whole numerator and denominator of `a/b` or `\frac{a}{b}` at `start`, with the index after it. */
export function readFraction(
  tokens: readonly MixedToken[],
  start: number,
): { num: string; den: string; end: number } | null {
  for (const shape of FRACTION_SHAPES) {
    const digits: string[] = [];
    const fits = shape.every((want, i) => {
      const tok = tokens[start + i];
      if (want === 'num') {
        if (tok?.t !== 'num' || !tok.whole) return false;
        digits.push(tok.v);
        return true;
      }
      return want === 'frac'
        ? tok?.t === 'fn' && tok.v === 'frac'
        : tok?.t === 'op' && tok.v === want;
    });
    if (fits)
      return { num: digits[0] as string, den: digits[1] as string, end: start + shape.length };
  }
  return null;
}
