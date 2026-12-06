// Text clean-up shared by the numeric and exact parsers.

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
 * Common clean-up: strips `$` delimiters and LaTeX spacing, turns dashes into `-`,
 * multiplication signs into `*`, division signs into `/`, `**` into `^`, superscripts
 * into `^(...)` and vulgar fractions into `(a/b)`.
 */
export function cleanMathText(input: string): string {
  let s = input.normalize('NFC');
  s = s.replace(/\$/g, '');
  s = s.replace(/\\[,;:! ]/g, ' ');
  s = s.replace(/\\(?:left|right)(?![a-zA-Z])/g, '');
  s = s.replace(/\\(?:times|cdot|ast)(?![a-zA-Z])/g, '*');
  s = s.replace(/[×·⋅∙✕]/g, '*');
  s = s.replace(/\\div(?![a-zA-Z])/g, '/');
  s = s.replace(/[÷∕]/g, '/');
  s = s.replace(/[−–—‐‑]/g, '-');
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
  let s = input.replace(/\\(?:text|mathrm|rm)\s*\{([^}]*)\}/g, '$1');
  s = cleanMathText(s).toLowerCase();
  s = s.replace(/[\s{}()]/g, '');
  s = s.replace(/\\/g, '');
  s = s.replace(/^(?:deg|degs|degree|degrees)$/, '°');
  s = s.replace(/([a-z])(\d)/g, '$1^$2');
  return s;
}

/**
 * Splits a unit from the end of an answer when the unit is one of `units`.
 * Returns the remaining text and the normalised unit, or `unit: null` when no listed unit ends the text.
 */
export function splitTrailingUnit(
  text: string,
  units: readonly string[],
): { rest: string; unit: string | null } {
  const wanted = new Set(units.map(normaliseUnit));
  const trimmed = text.trim();
  for (let start = 1; start < trimmed.length; start++) {
    const candidate = normaliseUnit(trimmed.slice(start));
    if (candidate !== '' && wanted.has(candidate)) {
      return { rest: trimmed.slice(0, start).trim(), unit: candidate };
    }
  }
  return { rest: trimmed, unit: null };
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
