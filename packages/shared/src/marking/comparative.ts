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

/** Longer input is never split (the engine refuses answers over 200 characters anyway). */
const MAX_INPUT = 200;
const WORDS = COMPARATIVE_WORDS.join('|');
// The word between the number and a unit: the unit part must not start with a digit, a sign, a
// point, a comma or a slash, so "4 more 500" is never read as 4500, nor "37 more 1/2" as 37.5.
const BEFORE_UNIT = new RegExp(`^(.*[\\d)])\\s+(${WORDS})\\s+([^\\s\\d.,/+\\-−].*)$`, 'iu');
// The word last, after the number and at most one unit.
const AT_END = new RegExp(`^(.*\\S)\\s+(${WORDS})$`, 'iu');

/** The answer split into its comparative word and the rest, or null when it has none. */
export function splitComparative(text: string): { rest: string; word: ComparativeWord } | null {
  if (text.length > MAX_INPUT) return null;
  const trimmed = text.trim();
  const before = BEFORE_UNIT.exec(trimmed);
  if (before) return { rest: `${before[1]} ${before[3]}`, word: lower(before[2] as string) };
  const end = AT_END.exec(trimmed);
  if (end) return { rest: end[1] as string, word: lower(end[2] as string) };
  return null;
}

function lower(word: string): ComparativeWord {
  return word.replace(/[A-Z]/g, (c) =>
    String.fromCharCode(c.charCodeAt(0) + 32),
  ) as ComparativeWord;
}
