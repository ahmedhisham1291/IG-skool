// Text clean-up shared by the numeric and exact parsers.

import { toAsciiDigits } from '../digits.ts';
import { spellVulgarFractions } from './mixed.ts';
import { acceptedUnits, canonicalUnit } from './units.ts';

const SUPERSCRIPTS: Record<string, string> = {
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
  '⁺': '+',
};

/**
 * Common clean-up: strips `$` delimiters and LaTeX spacing, turns `\pm` and `+/-` into `±`,
 * and `+-` into `±` where it opens an expression (`+-8`, `x = +-8`; `3+-2` stays `3 + (-2)`),
 * so `+-8` is never read as `-8`; turns dashes into `-`,
 * multiplication signs into `*`, division signs into `/`, `**` into `^`, superscripts
 * into `^(...)` and vulgar fractions into `(a/b)`, or ` a/b` after a whole number (mixed.ts). Arabic-Indic digits become 0-9, the Arabic
 * decimal separator `٫` a point, the Arabic thousands separator `٬` and the Arabic comma `،` a
 * comma, the Arabic percent sign `٪` becomes `%`; `≤`, `⩽` and `\le` become `<=`, `≥`, `⩾` and `\ge` become `>=`; the curly quotes `’` and `‘` (iOS types them for `'`) and the prime `′` become `'`, and
 * the double prime `″` becomes `''`.
 */
export function cleanMathText(input: string): string {
  let s = toAsciiDigits(input.normalize('NFC'));
  s = s
    .replace(/\u066b/g, '.')
    .replace(/[\u066c\u060c]/g, ',')
    .replace(/\u066a/g, '%');
  s = s.replace(/[’‘′]/g, "'").replace(/″/g, "''");
  s = s.replace(/\$/g, '');
  s = s.replace(/\\[,;:! ]/g, ' ');
  s = s.replace(/\\(?:left|right)(?![a-zA-Z])/g, '');
  s = s.replace(/\\pm(?![a-zA-Z])/g, '±');
  s = s.replace(/\\(?:times|cdot|ast)(?![a-zA-Z])/g, '*');
  s = s.replace(/[×·⋅∙✕]/g, '*');
  s = s.replace(/\\div(?![a-zA-Z])/g, '/');
  s = s.replace(/[÷∕]/g, '/');
  s = s.replace(/[−–—‐‑]/g, '-');
  s = s.replace(/[≤⩽]|\\leq?(?![a-zA-Z])/g, '<=').replace(/[≥⩾]|\\geq?(?![a-zA-Z])/g, '>=');
  s = s.replace(/\+\s*\/\s*-/g, '±');
  s = s.replace(/(^|[=,:;([{])\s*\+\s*-/g, '$1±');
  s = s.replace(/\*\*/g, '^');
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g, (m) => {
    const digits = [...m].map((c) => SUPERSCRIPTS[c] ?? '').join('');
    return `^(${digits})`;
  });
  s = spellVulgarFractions(s);
  s = s.replace(/\s+/g, ' ').trim();
  return s;
}

/**
 * Drops one full stop that ends the answer as a sentence: `37.7.`, `12 cm.`, `(1, 5).`. The
 * text before it must not end in a point (`11, 13, 15...` keeps its dots). After a whole number
 * (`50.`, `٥٠.`, `5,000.`, `L.E 50.`, `10³.`) the point is kept unless `afterWholeNumber` is set,
 * since in a numeric answer `50.` is 50 to 2 significant figures; exact answers set it, as they
 * ignore precision (`7.` is `7`). After a fraction (`3/4.`) it is dropped: a fraction shows no
 * precision. After a unit with a power (`420 cm^3.`) only the units of the key can tell it from a
 * number, so `splitTrailingUnit` drops it.
 */
export function dropFinalFullStop(text: string, afterWholeNumber: boolean): string {
  if (!text.endsWith('.')) return text;
  const before = text.slice(0, -1).trimEnd();
  if (before === '' || before.endsWith('.')) return text;
  return afterWholeNumber || !endsInWholeNumber(before) || endsInDenominator(before)
    ? before
    : text;
}

/** True when the digits that end the text stand under a fraction or division sign: `3/4`, `3 ÷ 4`. */
function endsInDenominator(text: string): boolean {
  let start = text.length;
  while (start > 0 && /\p{Nd}/u.test(text[start - 1] as string)) start--;
  return start < text.length && /[/÷∕]$/.test(text.slice(0, start).trimEnd());
}

const SUPERSCRIPT_DIGITS = new Set('⁰¹²³⁴⁵⁶⁷⁸⁹');

/**
 * True when the last number of the text is whole: it ends in a run of digits of any script with
 * no point inside that run. A power in superscripts after it (`10³`) belongs to the number; after
 * a letter (`cm²`) it is a unit. A scan from the end, linear.
 */
function endsInWholeNumber(text: string): boolean {
  let end = text.length;
  while (end > 0 && SUPERSCRIPT_DIGITS.has(text[end - 1] as string)) end--;
  let start = end;
  while (start > 0 && /[\p{Nd}.٫]/u.test(text[start - 1] as string)) start--;
  const run = text.slice(start, end);
  return /\p{Nd}$/u.test(run) && !/[.٫]/.test(run);
}

/**
 * The canonical spelling of a unit, so that spellings of the same unit compare equal (units.ts):
 * `cm²`, `cm^2`, `cm2`, `\text{cm}^2`, `square centimetres`, `sq. cm` and `cm squared` all
 * become `cm^2`; `km per hour` and `kmph` become `km/h`; `degrees` becomes `°`.
 */
export function normaliseUnit(input: string): string {
  if (input.trim() === '$') return '$';
  return canonicalUnit(cleanMathText(unwrapTextCommands(input)));
}

const TEXT_COMMANDS = ['\\text', '\\mathrm', '\\rm'];

/**
 * Replaces `\text{cm}`, `\mathrm{cm}` and `\rm{cm}` by `cm`. A hand-written scan in one pass,
 * so no input can make it backtrack.
 */
export function unwrapTextCommands(input: string): string {
  let out = '';
  let i = 0;
  let noMoreCloses = false;
  while (i < input.length) {
    const command =
      input[i] === '\\' ? TEXT_COMMANDS.find((c) => input.startsWith(c, i)) : undefined;
    if (command && !noMoreCloses) {
      let open = i + command.length;
      while (input[open] === ' ') open++;
      if (input[open] === '{') {
        const close = input.indexOf('}', open + 1);
        if (close === -1) {
          noMoreCloses = true;
        } else {
          out += input.slice(open + 1, close);
          i = close + 1;
          continue;
        }
      }
    }
    out += input[i];
    i++;
  }
  return out;
}

/** Longest raw text tried as a unit at the end of an answer, such as `\text{cm}^{2}`. */
const MAX_UNIT_TEXT = 40;

/**
 * The one comparison of a typed unit with the units of a key, for a unit after the number and for
 * one before it: its canonical spelling when it is one of `wanted`, else null.
 */
function readUnit(typed: string, wanted: ReadonlySet<string>): string | null {
  const unit = normaliseUnit(typed);
  return unit !== '' && wanted.has(unit) && bracketsBalance(typed) ? unit : null;
}

/**
 * Splits a unit from the end of an answer when the unit is one of `units`.
 * Returns the remaining text and the normalised unit, or `unit: null` when no listed unit ends the text.
 * The unit text must have balanced brackets, so the bracket that closes the answer is never cut
 * off with it: `2(x+4) cm` gives `2(x+4)` and `cm`, not `2(x+4` (W91).
 * One full stop after the unit is not part of it: `420 cm^3.` gives `420` and `cm^3`.
 */
export function splitTrailingUnit(
  text: string,
  units: readonly string[],
): { rest: string; unit: string | null } {
  const wanted = acceptedUnits(units.map(normaliseUnit));
  const trimmed = text.trim();
  const unstopped = dropFinalFullStop(trimmed, true);
  // As typed first, since the stop may belong to the unit (`3 L.E.`).
  for (const s of unstopped === trimmed ? [trimmed] : [trimmed, unstopped]) {
    for (let start = Math.max(1, s.length - MAX_UNIT_TEXT); start < s.length; start++) {
      const unit = readUnit(s.slice(start), wanted);
      if (unit !== null) return { rest: s.slice(0, start).trim(), unit };
    }
  }
  return { rest: trimmed, unit: null };
}

const CLOSING: Record<string, string> = { ')': '(', ']': '[', '}': '{' };

/** True when every bracket in the text is closed by its own kind, in order. */
function bracketsBalance(text: string): boolean {
  const open: string[] = [];
  for (const c of text) {
    if (c === '(' || c === '[' || c === '{') open.push(c);
    else if (c in CLOSING && open.pop() !== CLOSING[c]) return false;
  }
  return open.length === 0;
}

/**
 * Splits a unit from the start of an answer (`£50`, `LE 50`, `egp 50`), compared like a unit at the
 * end. The longest unit wins, so `pounds 50` is not `pound` and `s 50`.
 */
export function splitLeadingUnit(
  text: string,
  units: readonly string[],
): { rest: string; unit: string | null } {
  const wanted = acceptedUnits(units.map(normaliseUnit));
  const listed = new Set(units.map((unit) => unit.trim()));
  const trimmed = text.trim();
  for (let end = Math.min(MAX_UNIT_TEXT, trimmed.length - 1); end > 0; end--) {
    const typed = trimmed.slice(0, end);
    const rest = trimmed.slice(end);
    if (cutsWord(typed, rest) || (!listed.has(typed) && cutsNumber(typed, rest))) continue;
    const unit = readUnit(typed, wanted);
    if (unit !== null) return { rest: rest.trim(), unit };
  }
  return { rest: trimmed, unit: null };
}

/** True when a cut after a unit would go through a word: `m|m 5`, `pound|s 50`. */
function cutsWord(unit: string, rest: string): boolean {
  return /\p{L}$/u.test(unit) && /^\p{L}/u.test(rest);
}

/**
 * True when a unit may have taken a digit or the decimal point off the number: `m2|50`, `LE.|50`
 * (the last point of `L.E.|50` is the unit's own). Only a spelling the key lists is read so.
 */
function cutsNumber(unit: string, rest: string): boolean {
  if (/\d$/.test(unit)) return /^[\d.,٫٬]/.test(rest);
  return /^\d/.test(rest) && unit.indexOf('.') === unit.length - 1;
}
