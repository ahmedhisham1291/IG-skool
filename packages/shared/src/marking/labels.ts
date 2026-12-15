// What may stand around the number of a numeric answer (W120, docs/adr/README.md "Named numeric
// answers"). Always: one name and `=` before it (`x = 4`, `θ = 60`, `gradient = 2`, `SF = 3`).
// Only when the key asks for it with `kind`: the words of a position (`8th`, `position 8`,
// `22nd term`) or of a multiplier (`×3`, `x3`, `scale factor 3`, `3 times`).

import type { NumericKey } from './schemas.ts';

/** Longest name read before `=`. */
const MAX_NAME = 30;

// One to three words of letters (Latin or Greek), joined by a space or a hyphen, with an optional
// subscript (`x_1`, `x_{1}`, `x₁`), then `=`. A bare digit after the name is not a subscript:
// `x2 = 16` may mean x² and stays unread. Anchored, with no overlapping repeats.
const NAME_RE =
  /^(?:[A-Za-z]+|[\u0370-\u03ff]+)(?:[ -](?:[A-Za-z]+|[\u0370-\u03ff]+)){0,2}(?:_\{?\d{1,2}\}?|[₀-₉]{1,2})? ?= ?/;

/**
 * `x = 4` → `4`, `gradient = -2` → `-2`. The text after `=` must hold no other `=`. Only the
 * numeric marker calls this: an exact answer keeps its `x = …` (`x = 3` is an equation there).
 */
export function dropName(text: string): string {
  const s = text.replace(/\s+/g, ' ').trim();
  const m = NAME_RE.exec(s);
  if (!m || m[0].length > MAX_NAME + 6) return text;
  const rest = s.slice(m[0].length);
  return rest === '' || rest.includes('=') ? text : rest;
}

const POSITION_WORD = '(?:position|pattern|term|diagram|step)';
const POSITION_RE = new RegExp(
  String.raw`^(?:the )?(?:${POSITION_WORD}(?: number| no)? )?(\d+) ?(st|nd|rd|th)?(?: ${POSITION_WORD})?$`,
  'i',
);

/** The English ordinal ending of a whole number: 1st, 2nd, 3rd, 4th, 11th, 22nd. */
function ordinalEnding(n: number): string {
  const lastTwo = n % 100;
  if (lastTwo >= 11 && lastTwo <= 13) return 'th';
  return ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th';
}

/** `8th`, `the 8th`, `position 8`, `pattern number 10`, `22nd term` → the whole number. */
function readPosition(text: string): string {
  const m = POSITION_RE.exec(text.replace(/\s+/g, ' ').trim().replace(/\.$/, ''));
  if (!m) return text;
  const digits = m[1] as string;
  const ending = m[2]?.toLowerCase();
  if (ending !== undefined && ending !== ordinalEnding(Number(digits))) return text;
  return digits;
}

const MULTIPLIER_WORDS = /^(?:(?:scale factor|sf|enlargement)(?: of| is)? ?)?(?:[×xX*] ?|times )?/i;

/** `×3`, `x3`, `* 3`, `scale factor 3`, `3 times`, `×1/3` → the number as typed after the words. */
function readMultiplier(text: string): string {
  const s = text.replace(/\s+/g, ' ').trim();
  let rest = s.slice((MULTIPLIER_WORDS.exec(s)?.[0] ?? '').length);
  if (rest.toLowerCase().endsWith(' times')) rest = rest.slice(0, -' times'.length).trim();
  return rest !== s && /\d/.test(rest) && !/[×xX*]/.test(rest) ? rest : text;
}

/** The text of a numeric answer with its name, and the words its key's `kind` allows, removed. */
export function readNumberText(key: NumericKey, text: string): string {
  const unnamed = dropName(text);
  if (key.kind === 'position') return readPosition(unnamed);
  if (key.kind === 'multiplier') return readMultiplier(unnamed);
  return unnamed;
}
