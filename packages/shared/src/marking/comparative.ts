// A comparative word after the number ("4 more", "4 more players", "2.5 minutes longer") answers a
// "how many more / how much longer" question in the stem's own words. Numeric answers only: the
// word is dropped once, after the number or between the number and its unit, and the rest is
// marked as before, so the value and the unit are still checked (docs/adr/0119).

/** Comparative words a child writes after a difference. Lower case; matched whole, any case. */
export const COMPARATIVE_WORDS: readonly string[] = [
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
];
const WORDS = COMPARATIVE_WORDS.join('|');
// The number part may hold digits, signs, fraction bars, points, commas and spaces; the word
// must follow a digit or a closing bracket, so "more" inside a unit or a word is never touched.
const AT_END = new RegExp(`^(.*[\\d)])\\s*(?:\\S+\\s+)?\\s*(${WORDS})$`, 'iu');
const BEFORE_UNIT = new RegExp(`^(.*[\\d)])\\s+(${WORDS})\\s+(\\S.*)$`, 'iu');
const TRAILING = new RegExp(`\\s+(${WORDS})$`, 'iu');

/** The answer without one comparative word after its number, or the answer unchanged. */
export function dropComparative(text: string): string {
  const before = BEFORE_UNIT.exec(text);
  if (before) return `${before[1]} ${before[3]}`;
  if (AT_END.test(text)) return text.replace(TRAILING, '');
  return text;
}
