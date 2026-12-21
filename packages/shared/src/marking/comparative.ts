// A comparative word after a numeric answer ("4 more", "4 more players", "2.5 minutes longer"),
// for keys that opt in with `comparatives` (docs/adr/0119). Pure string work, no locale APIs: the
// same in Node, Deno and React Native.

/** Comparative words a key may list. Lower case; an answer's word is matched in any case. */
export const COMPARATIVE_WORDS = [
  'more',
  'fewer',
  'less',
  'longer',
  'shorter',
  'taller',
  'higher',
  'lower',
  'heavier',
  'lighter',
  'older',
  'younger',
  'greater',
  'bigger',
  'smaller',
  'further',
  'farther',
  'faster',
  'slower',
  'cheaper',
  'dearer',
  'earlier',
  'later',
  'wider',
  'narrower',
  'deeper',
] as const;
export type ComparativeWord = (typeof COMPARATIVE_WORDS)[number];

/** Each word's opposites: only these make a right number `incorrect` (docs/adr/0119). */
const OPPOSITE_PAIRS: ReadonlyArray<readonly [ComparativeWord, ComparativeWord]> = [
  ['more', 'fewer'],
  ['more', 'less'],
  ['greater', 'less'],
  ['greater', 'smaller'],
  ['bigger', 'smaller'],
  ['longer', 'shorter'],
  ['taller', 'shorter'],
  ['higher', 'lower'],
  ['heavier', 'lighter'],
  ['older', 'younger'],
  ['faster', 'slower'],
  ['cheaper', 'dearer'],
  ['earlier', 'later'],
  ['wider', 'narrower'],
];

/** True when `word` is an opposite of a listed word and not listed itself (`fewer` for `["more"]`). */
export function isOpposite(word: ComparativeWord, listed: readonly ComparativeWord[]): boolean {
  if (listed.includes(word)) return false;
  return OPPOSITE_PAIRS.some(
    ([a, b]) => (a === word && listed.includes(b)) || (b === word && listed.includes(a)),
  );
}

/** Longer input is never split (the engine refuses answers over 200 characters anyway). */
const MAX_INPUT = 200;
// Any of the words as a whole word: no letter (of any script) touches it on either side.
const ANY_WORD = new RegExp(
  `(?:^|[^\\p{L}])(${COMPARATIVE_WORDS.join('|')})(?=[^\\p{L}]|$)`,
  'giu',
);

/** An answer around its one comparative word: `4 more players` is `4`, `more`, `players`. */
export interface ComparativeSplit {
  head: string;
  word: ComparativeWord;
  tail: string;
}

/**
 * The answer split at its comparative word, or null: when it holds none, more than one (before or
 * after the number), a word that is first, or a word not set off by spaces (`4more`, `4 more!`).
 * Digits should already be ASCII (`toAsciiDigits`), so every script meets the same rules.
 */
export function splitComparative(text: string): ComparativeSplit | null {
  if (text.length > MAX_INPUT) return null;
  const found = [...text.matchAll(ANY_WORD)];
  if (found.length !== 1) return null;
  const match = found[0] as RegExpMatchArray;
  const typed = match[1] as string;
  const start = (match.index ?? 0) + match[0].length - typed.length;
  const end = start + typed.length;
  const word = lowerAscii(typed);
  if (!isWord(word)) return null; // "faſter": the `i` flag folds more than A-Z; refused.
  const head = text.slice(0, start).trim();
  const tail = text.slice(end).trim();
  if (head === '' || !/\s/.test(text.charAt(start - 1))) return null;
  if (end < text.length && !/\s/.test(text.charAt(end))) return null;
  return { head, word, tail };
}

function isWord(word: string): word is ComparativeWord {
  return (COMPARATIVE_WORDS as readonly string[]).includes(word);
}

function lowerAscii(word: string): string {
  return word.replace(/[A-Z]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 32));
}
