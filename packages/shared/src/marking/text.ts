// Text clean-up shared by the numeric and exact parsers.

import { toAsciiDigits } from '../digits.ts';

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

const VULGAR_FRACTIONS: Record<string, string> = {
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

/**
 * Common clean-up: strips `$` delimiters and LaTeX spacing, turns `\pm` and `+/-` into `±`,
 * and `+-` into `±` where it opens an expression (`+-8`, `x = +-8`; `3+-2` stays `3 + (-2)`),
 * so `+-8` is never read as `-8`; turns dashes into `-`,
 * multiplication signs into `*`, division signs into `/`, `**` into `^`, superscripts
 * into `^(...)` and vulgar fractions into `(a/b)`. Arabic-Indic digits become 0-9, the Arabic
 * decimal separator `٫` a point and the Arabic thousands separator `٬` a comma.
 */
export function cleanMathText(input: string): string {
  let s = toAsciiDigits(input.normalize('NFC'));
  s = s.replace(/\u066b/g, '.').replace(/\u066c/g, ',');
  s = s.replace(/\$/g, '');
  s = s.replace(/\\[,;:! ]/g, ' ');
  s = s.replace(/\\(?:left|right)(?![a-zA-Z])/g, '');
  s = s.replace(/\\pm(?![a-zA-Z])/g, '±');
  s = s.replace(/\\(?:times|cdot|ast)(?![a-zA-Z])/g, '*');
  s = s.replace(/[×·⋅∙✕]/g, '*');
  s = s.replace(/\\div(?![a-zA-Z])/g, '/');
  s = s.replace(/[÷∕]/g, '/');
  s = s.replace(/[−–—‐‑]/g, '-');
  s = s.replace(/\+\s*\/\s*-/g, '±');
  s = s.replace(/(^|[=,:;([{])\s*\+\s*-/g, '$1±');
  s = s.replace(/\*\*/g, '^');
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g, (m) => {
    const digits = [...m].map((c) => SUPERSCRIPTS[c] ?? '').join('');
    return `^(${digits})`;
  });
  s = s.replace(/[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]/g, (m) => `(${VULGAR_FRACTIONS[m] ?? m})`);
  s = s.replace(/\s+/g, ' ').trim();
  return s;
}

/**
 * Normalises a unit so that spellings of the same unit compare equal:
 * `cm²`, `cm^2`, `cm2`, `CM ^ 2` and `\text{cm}^2` all become `cm^2`.
 */
export function normaliseUnit(input: string): string {
  if (input.trim() === '$') return '$';
  let s = unwrapTextCommands(input);
  s = cleanMathText(s).toLowerCase();
  s = s.replace(/[\s{}()]/g, '');
  s = s.replace(/\\/g, '');
  s = s.replace(/^(?:deg|degs|degree|degrees)$/, '°');
  s = s.replace(/([a-z])(\d)/g, '$1^$2');
  return s;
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
 * Splits a unit from the end of an answer when the unit is one of `units`.
 * Returns the remaining text and the normalised unit, or `unit: null` when no listed unit ends the text.
 * The unit text must have balanced brackets, so the bracket that closes the answer is never cut
 * off with it: `2(x+4) cm` gives `2(x+4)` and `cm`, not `2(x+4` (W91).
 */
export function splitTrailingUnit(
  text: string,
  units: readonly string[],
): { rest: string; unit: string | null } {
  const wanted = new Set(units.map(normaliseUnit));
  const trimmed = text.trim();
  for (let start = Math.max(1, trimmed.length - MAX_UNIT_TEXT); start < trimmed.length; start++) {
    const candidate = normaliseUnit(trimmed.slice(start));
    if (candidate !== '' && wanted.has(candidate) && bracketsBalance(trimmed.slice(start))) {
      return { rest: trimmed.slice(0, start).trim(), unit: candidate };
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

/** Splits a unit from the start of an answer (currency signs such as `$` or `£`). */
export function splitLeadingUnit(
  text: string,
  units: readonly string[],
): { rest: string; unit: string | null } {
  const trimmed = text.trim();
  for (const unit of units) {
    const u = unit.trim();
    if (u !== '' && trimmed.startsWith(u) && trimmed.length > u.length) {
      return { rest: trimmed.slice(u.length).trim(), unit: normaliseUnit(u) };
    }
  }
  return { rest: trimmed, unit: null };
}
