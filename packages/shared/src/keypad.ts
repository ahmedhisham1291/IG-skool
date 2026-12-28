// The answer keypad of the phone app (W180): the text each of its keys types. The phone's
// MathKeypad lays these keys out on two pages and a test there proves it types exactly this set;
// the lesson-pack keypad check (lesson-pack/keypad-check.ts) proves that a right answer to every
// typed question under content/ can be entered with it. Letters come from the system keyboard
// behind the keypad's "abc" key, so a unit or a letter of algebra never needs a key of its own.

import { spellVulgarFractions } from './marking/mixed.ts';

/** The text one key of the keypad types. Roots and powers open a bracket that `)` closes. */
export const KEYPAD_TEXTS = [
  '0',
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '.',
  ',',
  '-',
  '+',
  '±',
  '×',
  '÷',
  '/',
  '^(',
  '^(2)',
  '√(',
  '(',
  ')',
  'π',
  '=',
  '<',
  '>',
  '≤',
  '≥',
  ':',
  '%',
  '°',
  "'",
  ' ',
  'x',
  'y',
  'n',
  'r',
  'd',
  'a',
  'b',
  'h',
  'l',
  'w',
] as const;

const KEYPAD_CHARACTERS = new Set(KEYPAD_TEXTS.join(''));

/** True when every character of the text can be typed with the keypad or its letters key. */
export function keypadCanType(text: string): boolean {
  for (const c of text) if (!KEYPAD_CHARACTERS.has(c) && !/^[A-Za-z]$/.test(c)) return false;
  return true;
}

const SUPERSCRIPT: Record<string, string> = {
  '⁰': '0',
  '¹': '1',
  '²': '2',
  '³': '3',
  '⁴': '4',
  '⁵': '5',
  '⁶': '6',
  '⁷': '7',
  '⁸': '8',
  '⁹': '9',
  '⁻': '-',
};

/**
 * An answer as a pupil types it with the keypad: `<=` is the `≤` key, `+-` the `±` key, `*` the
 * `×` key, `pi` the `π` key, and every root and power opens a bracket (`2^3` is `2^(3)`,
 * `sqrt(5)` and `√5` are `√(5)`). Other text is left as it is.
 */
export function keypadSpelling(form: string): string {
  let s = form.normalize('NFC');
  s = spellVulgarFractions(s.replace(/[−–—]/g, '-').replace(/[’‘′]/g, "'"));
  s = s.replace(/<=|⩽|\\leq?(?![a-zA-Z])/g, '≤').replace(/>=|⩾|\\geq?(?![a-zA-Z])/g, '≥');
  s = s.replace(/\\pm(?![a-zA-Z])|\+\s*\/\s*-/g, '±');
  s = s.replace(/(^|[=,:;(])(\s*)\+\s*-/g, '$1$2±');
  s = s.replace(/\*/g, '×');
  s = s.replace(/(?<![A-Za-z])pi(?![A-Za-z])/g, 'π');
  s = s.replace(/sqrt\(/g, '√(');
  s = s.replace(/√(?!\()(\d+(?:\.\d+)?|[A-Za-z])/g, '√($1)');
  s = s.replace(/\^\{([^{}]*)\}/g, '^($1)');
  s = s.replace(/\^(-?(?:\d+(?:\.\d+)?|[A-Za-z]))/g, '^($1)');
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => `^(${[...m].map((c) => SUPERSCRIPT[c]).join('')})`);
  return s;
}
