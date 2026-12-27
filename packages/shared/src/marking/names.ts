// A name or a label written before an exact answer (docs/adr/0139): `V = 144π` is read as `144π`,
// `centre (3, 2)` as `(3,2)` and `x = 3, y = 2` as `(3,2)`. The name and `=` are those a numeric
// answer has (labels.ts). Each reading is tried after the text as typed.

import { ExpressionError, parseStatement, tokenize } from './expression.ts';
import { NAME, splitName } from './labels.ts';
import { splitItems } from './lists.ts';
import { cleanMathText } from './text.ts';

/** The marks of an image (`A'`, `A″`), as the keyboards type them. */
const PRIMES = "['’‘′″]{0,3}";
const LETTER = `[a-z]${PRIMES}`;
// The words that name a point without `=`. A list, not any word: `not (3, 2)` is no label.
const POINT_WORDS =
  '(?:the )?(?:cent(?:re|er)|mid-?point|point|vertex|coordinates)(?: of (?:enlargement|rotation))?';
/**
 * What may stand before the opening bracket of a point: any name and `=` (`A' =`), or a point word
 * or one letter, alone or with `=` or `:` (`centre`, `midpoint M`, `M:`).
 */
const LABEL_RE = new RegExp(
  `^(?:${NAME}${PRIMES} ?=|(?:${POINT_WORDS}(?: ${LETTER})?|${LETTER}) ?[=:]?) ?(?=\\()`,
  'i',
);
/** `x = 3, y = 2`: both coordinates named, x first. Neither value may hold `=` or a separator. */
const COORDINATES_RE = /^x ?= ?([^=,;،]+?)(?: ?[,;،] ?| and )y ?= ?([^=,;،]+)$/i;

function parses<T>(read: () => T): T | null {
  try {
    return read();
  } catch (error) {
    if (!(error instanceof ExpressionError)) throw error;
    return null;
  }
}

/** True for two readable values in one pair of round brackets: `(3, 2)`, `(-1/2, 4n)`. */
function isPoint(text: string): boolean {
  const s = cleanMathText(text);
  if (!s.startsWith('(') || !s.endsWith(')')) return false;
  return parses(() => parseStatement(s.slice(1, -1)))?.seps.join() === ',';
}

/** True for a point or a list of points: `(3, 2)`, `(4, 0), (0, 6)`. */
export function isPointAnswer(text: string): boolean {
  return splitItems(text).every(isPoint);
}

/** `V = 144π` → `144π`; null when there is no name, or when the text is a statement of its own. */
function readNamed(text: string): string | null {
  const named = splitName(text);
  // An inequality is a statement about its letter, not a value with a name.
  if (named === null || /[<>]/.test(cleanMathText(named.value))) return null;
  // `x = 3x + 4` is an equation in x: a letter that stands in the value does not name it.
  const symbols = parses(() => tokenize(named.value)) ?? [];
  return symbols.some((token) => token.t === 'sym' && token.v === named.name) ? null : named.value;
}

/** `centre (3, 2)`, `A' = (3, 2)` and `x = 3, y = 2` → the point; null when it is none of them. */
function readPoint(text: string): string | null {
  const s = text.replace(/\s+/g, ' ').trim();
  const label = LABEL_RE.exec(s);
  const coordinates = COORDINATES_RE.exec(s);
  const point = coordinates
    ? `(${coordinates[1] as string},${coordinates[2] as string})`
    : s.slice(label?.[0].length ?? s.length);
  return isPoint(point) ? point : null;
}

/** The answer without its name or label, or null when it has none that may be left out. */
export function readUnnamed(text: string, wantsPoint: boolean): string | null {
  return (wantsPoint ? readPoint(text) : null) ?? readNamed(text);
}
