// Reading short texts with plain loops: each looks at a character once, so no text, however long or
// odd, can hold the server or a phone up.

const isDigit = (c: string | undefined) => c !== undefined && c >= '0' && c <= '9';

/** Drops every character of `drop` from the end. */
export function dropEnd(text: string, drop: string): string {
  let end = text.length;
  while (end > 0 && drop.includes(text.charAt(end - 1))) end--;
  return text.slice(0, end);
}

export interface Fraction {
  /** Where it starts and ends in the text. */
  start: number;
  end: number;
  top: string;
  bottom: string;
}
/** The first `3/4` of a text from `from` on: a slash with a digit on each side. */
export function findFraction(text: string, from = 0): Fraction | null {
  for (let i = text.indexOf('/', from); i >= 0; i = text.indexOf('/', i + 1)) {
    if (i === from || !isDigit(text[i - 1]) || !isDigit(text[i + 1])) continue;
    let [start, end] = [i - 1, i + 2];
    while (start > from && isDigit(text[start - 1])) start--;
    while (isDigit(text[end])) end++;
    return { start, end, top: text.slice(start, i), bottom: text.slice(i + 1, end) };
  }
  return null;
}

/** The number a text starts with and what follows it: `45 cm²` is `45` and `cm²`. */
export function leadingNumber(text: string): { number: string; rest: string } {
  let end = 0;
  while (end < text.length && '-−0123456789./ %'.includes(text.charAt(end))) end++;
  return { number: text.slice(0, end).trimEnd(), rest: text.slice(end) };
}

/** Whether a minus before place `at` is a sign: not a dash after a number or a bracket. */
export function signedAt(text: string, at: number): boolean {
  const before = text[at - 2];
  return text[at - 1] === '-' && !isDigit(before) && before !== ')';
}
