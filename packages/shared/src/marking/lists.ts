// Two answers joined by words (W120, docs/adr/README.md "Named numeric answers"). Where a key
// holds a ± form (`±8`, `x = ±8`), `8 or -8`, `-8 and 8`, `x = 8 or x = -8` and `8, -8` are read
// as that ± form. Where a key holds a plain list (`2, 3, 5, 7`, no brackets), `and` before an item
// is read as a comma: `2, 3, 5 and 7`. `or` is not, outside ± keys: a list joined by `or` offers
// a choice, it does not give every item. Coordinate keys (`(1,5)`) are left alone.

type Normalise = (text: string) => string;

const WORD_SEPARATOR = /^\s(?:or|and)\s/i;

/** The text split at `,`, `،`, `;`, ` or ` and ` and ` outside brackets. A plain scan, linear. */
export function splitItems(text: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i] as string;
    if ('([{'.includes(c)) depth++;
    else if (')]}'.includes(c)) depth = Math.max(0, depth - 1);
    else if (depth === 0 && (c === ',' || c === ';' || c === '،')) {
      parts.push(text.slice(start, i));
      start = i + 1;
    } else if (depth === 0 && /\s/.test(c)) {
      const word = WORD_SEPARATOR.exec(text.slice(i, i + 6));
      if (word) {
        parts.push(text.slice(start, i));
        start = i + word[0].length;
        i = start - 1;
      }
    }
  }
  parts.push(text.slice(start));
  return parts.map((p) => p.trim());
}

const NAMED_RE = /^(\p{L}+) ?= ?(.+)$/u;

function named(item: string): { name: string; value: string } {
  const m = NAMED_RE.exec(item.replace(/\s+/g, ' '));
  return m ? { name: m[1] as string, value: m[2] as string } : { name: '', value: item };
}

/** True when an accepted form of the key is a ± answer. */
export function isPlusMinusKey(accepted: readonly string[], normalise: Normalise): boolean {
  return accepted.some((form) => normalise(form).includes('±'));
}

/** True when an accepted form is a list (`,` or `،`) and no form has brackets (coordinates have them). */
export function isPlainListKey(accepted: readonly string[]): boolean {
  return accepted.some((form) => /[,،]/.test(form)) && !accepted.some((form) => /[([{]/.test(form));
}

/**
 * `8 or -8`, `x = -8 and x = 8`, `8, -8` → `±8` and `±(8)`, or `x = ±8` and `x = ±(8)`: two
 * items, the same name on both, on one only (`x = 8 or -8`: the bare item takes it) or on none,
 * values of opposite sign. Both spellings are given because `±2√3` reads as `(±2)√3` and `±(2+x)`
 * needs its brackets. Empty when not such a pair.
 */
export function readPlusMinus(text: string, normalise: Normalise): string[] {
  const items = splitItems(text);
  if (items.length !== 2 || items.some((item) => item === '')) return [];
  const [a, b] = items.map(named) as [
    { name: string; value: string },
    { name: string; value: string },
  ];
  if (a.name !== '' && b.name !== '' && a.name.toLowerCase() !== b.name.toLowerCase()) return [];
  const na = normalise(a.value);
  const nb = normalise(b.value);
  if (normalise(`-(${a.value})`) !== nb) return [];
  const positive = na.startsWith('-') ? b.value : a.value;
  const label = a.name || b.name;
  const name = label ? `${label} = ` : '';
  return [`${name}±${positive}`, `${name}±(${positive})`];
}

/**
 * `2, 3, 5 and 7`, `2, 3, 5, and 7` and `2، 3، 5 and 7` → `2, 3, 5, 7`: a word `and` with
 * spaces on both sides becomes a comma, and a comma just before it goes. A scan over the words,
 * linear in the length of the text.
 */
export function readAndList(text: string): string | null {
  if (!/\sand\s/i.test(text)) return null;
  const parts = text.split(/(\s+)/);
  let out = parts[0] as string;
  for (let i = 1; i + 1 < parts.length; i += 2) {
    const word = parts[i + 1] as string;
    if (word.toLowerCase() === 'and' && i + 2 < parts.length) {
      out = `${out.replace(/[,،]$/, '')}, ${parts[i + 3] ?? ''}`;
      i += 2;
    } else {
      out += `${parts[i] as string}${word}`;
    }
  }
  return out;
}
