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
