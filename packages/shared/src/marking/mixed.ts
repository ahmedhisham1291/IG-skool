// The one rule for a mixed number (W98), shared by the numeric and exact parsers.
//
// Pupils write a mixed number as a whole number, a space and a fraction: `1 3/5` is one and three
// fifths (8/5), and `-1 3/5` is minus all of it (-8/5). LaTeX writes it `1\frac{3}{5}`. The
// fraction must be proper (0 < numerator < denominator); `1 3/5` is never read as 13/5.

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
