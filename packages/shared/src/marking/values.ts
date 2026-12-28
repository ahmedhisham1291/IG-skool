// An exact answer read by its maths: one expression, or a list of them joined by `=`, `,`, `:`,
// `;` or an inequality sign, or a point in brackets. Two are the same when they have the same
// shape and each pair of expressions is equal (algebra.ts): `x = 14/2` is `x = 7`.

import { PI_VALUES, type Quotient, quotientOf, sameQuotient } from './algebra.ts';
import { type Expr, ExpressionError, parseStatement, type ReadOptions } from './expression.ts';
import { joinThousands } from './numbers.ts';
import { MAX_ANSWER_LENGTH } from './schemas.ts';
import { cleanMathText } from './text.ts';

export type Value =
  { k: 'one'; expr: Expr } | { k: 'list'; point: boolean; seps: string[]; items: Value[] };

export interface ValueOptions extends ReadOptions {
  /** Digits may be grouped in threes: `1,240 x 3` and `1 240 x 3`. Not where a comma lists. */
  thousands?: boolean;
}

const SEPARATOR = /^(?:<=|>=|[=<>,:;])/;

/** Splits at the separators outside every bracket; null when the brackets do not match. */
export function splitOutside(s: string): { items: string[]; seps: string[] } | null {
  const items: string[] = [];
  const seps: string[] = [];
  let [depth, start] = [0, 0];
  for (let i = 0; i < s.length; i++) {
    const c = s[i] as string;
    if ('([{'.includes(c)) depth++;
    else if (')]}'.includes(c)) depth--;
    if (depth < 0) return null;
    const sep = depth === 0 ? SEPARATOR.exec(s.slice(i, i + 2))?.[0] : undefined;
    if (sep === undefined) continue;
    items.push(s.slice(start, i));
    seps.push(sep);
    i += sep.length - 1;
    start = i + 1;
  }
  items.push(s.slice(start));
  return depth === 0 ? { items, seps } : null;
}

/** Reads cleaned text; `(3, 2)` is a point, `(3 + 2)` an expression. Throws ExpressionError. */
function readClean(text: string, options: ReadOptions, inPoint = false): Value {
  const s = text.trim();
  const split = splitOutside(s);
  if (!split) throw new ExpressionError('Brackets do not match');
  if (split.seps.length > 0) {
    const items = split.items.map((item) => readClean(item, options));
    return { k: 'list', point: inPoint, seps: split.seps, items };
  }
  if (!inPoint && s.startsWith('(') && s.endsWith(')')) {
    const inside = splitOutside(s.slice(1, -1));
    if (inside && inside.seps.length > 0) return readClean(s.slice(1, -1), options, true);
  }
  const [expr] = parseStatement(s, options).parts;
  return { k: 'one', expr: expr as Expr };
}

/** The answer as a value, or null when it cannot be read as maths. */
export function readValue(text: string, options: ValueOptions = {}): Value | null {
  if (text.length > MAX_ANSWER_LENGTH) return null;
  const clean = cleanMathText(text);
  return attempt(() => readClean(options.thousands ? joinThousands(clean) : clean, options));
}

/** The result, or null when the text or its maths is beyond what the engine reads. */
export function attempt<T>(read: () => T): T | null {
  try {
    return read();
  } catch (error) {
    if (!(error instanceof ExpressionError)) throw error;
    return null;
  }
}

/** A value with its expressions worked out once, ready to be compared. */
type Worked = Quotient | { point: boolean; seps: string; items: Worked[] };

function work(value: Value, pi?: (typeof PI_VALUES)[number]): Worked {
  if (value.k === 'one') return quotientOf(value.expr, pi);
  const items = value.items.map((item) => work(item, pi));
  return { point: value.point, seps: value.seps.join(' '), items };
}

function same(a: Worked, b: Worked): boolean {
  if ('p' in a || 'p' in b) return 'p' in a && 'p' in b && sameQuotient(a, b);
  return (
    a.point === b.point &&
    a.seps === b.seps &&
    a.items.every((item, i) => same(item, b.items[i] as Worked))
  );
}

/**
 * True when two values are the same maths. With `piValues`, `wanted` also holds with 3.14, 3.142
 * or 22/7 for its π: `r × r × 3.14` is then `πr²`. A letter that `wanted` does not have is never
 * right, so words cannot vanish into a zero (`not 0` is n × o × t × 0).
 */
export function sameValue(typed: Value, wanted: Value, piValues = false): boolean {
  const known = lettersOf(wanted);
  if ([...lettersOf(typed)].some((letter) => !known.has(letter))) return false;
  return (
    attempt(() => {
      const answer = work(typed);
      return [undefined, ...(piValues ? PI_VALUES : [])].some(
        (pi) => attempt(() => same(answer, work(wanted, pi))) === true,
      );
    }) === true
  );
}

/** The letters of a value. */
function lettersOf(value: Value, found = new Set<string>()): Set<string> {
  if (value.k === 'list') value.items.forEach((item) => lettersOf(item, found));
  else someNode(value.expr, (node) => node.k === 'sym' && node.v !== 'π' && !found.add(node.v));
  return found;
}

/** Every number, letter and sign of an expression tree that `test` accepts. */
export function someNode(e: Expr, test: (node: Expr) => boolean): boolean {
  if (test(e)) return true;
  const inside = (list: readonly Expr[]) => list.some((x) => someNode(x, test));
  switch (e.k) {
    case 'sum':
      return inside(e.terms);
    case 'prod':
      return inside(e.num) || inside(e.den);
    case 'pow':
      return inside([e.base, e.exp]);
    case 'root':
      return inside(e.index ? [e.index, e.arg] : [e.arg]);
    case 'pm':
      return someNode(e.arg, test);
    default:
      return false;
  }
}
