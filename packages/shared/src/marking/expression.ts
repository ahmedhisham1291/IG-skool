// Reads a maths expression as pupils type it (plain text, Unicode or LaTeX) into a small tree.
// Only structure is read: nothing is evaluated, so `25π` and `78.5` stay different.

import { isProperFraction } from './mixed.ts';
import { trimTrailingZeros } from './numbers.ts';
import { MAX_ANSWER_LENGTH } from './schemas.ts';
import { cleanMathText } from './text.ts';
import { readTimesLetters } from './times-letter.ts';

export type Expr =
  | { k: 'num'; v: string }
  | { k: 'sym'; v: string }
  | { k: 'sum'; terms: Expr[] }
  | { k: 'prod'; neg: boolean; num: Expr[]; den: Expr[] }
  | { k: 'pow'; base: Expr; exp: Expr }
  | { k: 'root'; index: Expr | null; arg: Expr }
  | { k: 'pm'; arg: Expr }
  /** A mixed number such as `1 3/5` or `1\frac{3}{5}` (mixed.ts); digits without leading zeros. */
  | { k: 'mixed'; whole: string; num: string; den: string };

/** A list of expressions joined by `=`, `,`, `:` or `;` (equations, coordinates, ratios). */
export interface Statement {
  parts: Expr[];
  seps: string[];
}

type Token =
  /** `whole` is true when the number was typed as digits only (`3`, not `3.0`). */
  | { t: 'num'; v: string; whole: boolean }
  | { t: 'sym'; v: string }
  | { t: 'op'; v: string }
  | { t: 'fn'; v: 'sqrt' | 'cbrt' | 'frac' };

const MAX_DEPTH = 40;
// Sticky patterns: matched at one position only, with no unbounded backtracking.
const NUMBER_RE = /\d+(?:\.\d+)?|\.\d+/y;
const COMMAND_RE = /\\([a-zA-Z]+)/y;
const WORDS = ['sqrt', 'cbrt', 'pi'] as const;
const SEPARATORS = new Set(['=', ',', ':', ';']);
const TIMES: Token = { t: 'op', v: '*' };
const COMMANDS: Record<string, Token> = {
  pi: { t: 'sym', v: 'π' },
  sqrt: { t: 'fn', v: 'sqrt' },
  frac: { t: 'fn', v: 'frac' },
  dfrac: { t: 'fn', v: 'frac' },
  tfrac: { t: 'fn', v: 'frac' },
};

export class ExpressionError extends Error {}

/**
 * Splits cleaned text into tokens. `pi`, `sqrt` and `cbrt` are words; other letters are single
 * symbols, except an `x` between two numeric factors, which is a times sign (times-letter.ts).
 */
export function tokenize(input: string): Token[] {
  return readTimesLetters(scan(input), TIMES);
}

function scan(input: string): Token[] {
  const s = cleanMathText(input);
  const lower = s.toLowerCase();
  const out: Token[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i] as string;
    if (c === ' ') {
      i++;
    } else if (/[0-9.]/.test(c)) {
      NUMBER_RE.lastIndex = i;
      const m = NUMBER_RE.exec(s);
      if (!m) throw new ExpressionError('Bad number');
      out.push({ t: 'num', v: normaliseNumber(m[0]), whole: /^\d+$/.test(m[0]) });
      i += m[0].length;
    } else if (c === '\\') {
      COMMAND_RE.lastIndex = i;
      const m = COMMAND_RE.exec(s);
      const cmd = m ? COMMANDS[m[1] as string] : undefined;
      if (!m || !cmd) throw new ExpressionError('Unknown command');
      out.push(cmd);
      i += m[0].length;
    } else if (c === 'π') {
      out.push({ t: 'sym', v: 'π' });
      i++;
    } else if (c === '√' || c === '∛') {
      out.push({ t: 'fn', v: c === '√' ? 'sqrt' : 'cbrt' });
      i++;
    } else if (/\p{L}/u.test(c)) {
      const word = WORDS.find((w) => lower.startsWith(w, i));
      if (word === 'pi') out.push({ t: 'sym', v: 'π' });
      else if (word === 'sqrt' || word === 'cbrt') out.push({ t: 'fn', v: word });
      else out.push({ t: 'sym', v: c });
      i += word ? word.length : 1;
    } else if ('+-±*/^()[]{}=,:;'.includes(c)) {
      const v = c === '{' ? '(' : c === '}' ? ')' : c;
      out.push({ t: 'op', v });
      i++;
    } else {
      throw new ExpressionError(`Unexpected ${c}`);
    }
  }
  return out;
}

/** `007` is `7`, `0.50` is `0.5`, `.5` is `0.5`, `2.0` is `2`. */
function normaliseNumber(raw: string): string {
  let [int = '', frac = ''] = raw.split('.');
  int = int.replace(/^0+(?=\d)/, '') || '0';
  frac = trimTrailingZeros(frac);
  return frac ? `${int}.${frac}` : int;
}

/** Parses an answer into a statement. Throws ExpressionError when it cannot be read. */
export function parseStatement(input: string): Statement {
  if (input.length > MAX_ANSWER_LENGTH) throw new ExpressionError('Too long');
  const parser = new Parser(tokenize(input));
  return parser.statement();
}

class Parser {
  private pos = 0;
  private depth = 0;
  private readonly tokens: Token[];

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  statement(): Statement {
    if (this.tokens.length === 0) throw new ExpressionError('Empty');
    const parts = [this.expr()];
    const seps: string[] = [];
    while (this.peekOp() !== null && SEPARATORS.has(this.peekOp() as string)) {
      seps.push(this.take().v);
      parts.push(this.expr());
    }
    if (this.pos < this.tokens.length) throw new ExpressionError('Unexpected token');
    return { parts, seps };
  }

  private expr(): Expr {
    this.enter();
    const terms = [this.term()];
    for (let op = this.peekOp(); op === '+' || op === '-' || op === '±'; op = this.peekOp()) {
      this.pos++;
      const term = this.term();
      terms.push(op === '-' ? negate(term) : op === '±' ? { k: 'pm', arg: term } : term);
    }
    this.depth--;
    return terms.length === 1 ? (terms[0] as Expr) : { k: 'sum', terms };
  }

  private term(): Expr {
    const product: Extract<Expr, { k: 'prod' }> = { k: 'prod', neg: false, num: [], den: [] };
    let last = this.unary();
    product.num.push(last);
    for (;;) {
      const op = this.peekOp();
      if (op === '*' || op === '/') {
        this.pos++;
        last = this.unary();
        (op === '*' ? product.num : product.den).push(last);
      } else if (this.startsFactor()) {
        if (this.tokens[this.pos - 1]?.t === 'num' && this.peek()?.t === 'num') {
          throw new ExpressionError('Two numbers side by side');
        }
        last = this.power();
        product.num.push(last);
      } else break;
    }
    return product.num.length === 1 && product.den.length === 0
      ? (product.num[0] as Expr)
      : product;
  }

  private unary(): Expr {
    const op = this.peekOp();
    if (op === '-' || op === '+' || op === '±') {
      this.pos++;
      this.enter();
      const inner = this.unary();
      this.depth--;
      if (op === '±') return { k: 'pm', arg: inner };
      return op === '-' ? negate(inner) : inner;
    }
    return this.power();
  }

  private power(): Expr {
    const base = this.primary();
    if (this.peekOp() !== '^') return base;
    this.pos++;
    this.enter();
    const exp = this.unary();
    this.depth--;
    return { k: 'pow', base, exp };
  }

  private primary(): Expr {
    const tok = this.peek();
    if (!tok) throw new ExpressionError('Unexpected end');
    const mixed = this.mixedNumber();
    if (mixed) return mixed;
    if (tok.t === 'num' || tok.t === 'sym') {
      this.pos++;
      return tok.t === 'num' ? { k: 'num', v: tok.v } : { k: 'sym', v: tok.v };
    }
    if (tok.t === 'op' && tok.v === '(') return this.group();
    if (tok.t === 'fn') {
      this.pos++;
      this.enter();
      let result: Expr;
      if (tok.v === 'frac') {
        const num = this.group();
        const den = this.group();
        result = { k: 'prod', neg: false, num: [num], den: [den] };
      } else {
        let index: Expr | null = tok.v === 'cbrt' ? { k: 'num', v: '3' } : null;
        if (tok.v === 'sqrt' && this.peekOp() === '[') {
          this.pos++;
          index = this.expr();
          this.expectOp(']');
        }
        if (index?.k === 'num' && index.v === '2') index = null;
        result = { k: 'root', index, arg: this.power() };
      }
      this.depth--;
      return result;
    }
    throw new ExpressionError('Unexpected token');
  }

  /**
   * Reads a mixed number at the current token: a whole number, then `a/b` or `\frac{a}{b}` with
   * whole a and b, the fraction proper. Only at the start or after a sign, `*`, `(` or a
   * separator, so `2x 1/2` and `1/2 3/4` keep their old reading; and not when a power follows,
   * where the reading would be unclear. Null, reading nothing, otherwise.
   */
  private mixedNumber(): Expr | null {
    const before = this.tokens[this.pos - 1];
    if (before && (before.t !== 'op' || !MIXED_MAY_FOLLOW.has(before.v))) return null;
    const whole = this.peek();
    if (whole?.t !== 'num' || !whole.whole) return null;
    const fraction = readFraction(this.tokens, this.pos + 1);
    if (
      !fraction ||
      (this.tokens[fraction.end]?.t === 'op' && this.tokens[fraction.end]?.v === '^')
    )
      return null;
    if (!isProperFraction(fraction.num, fraction.den)) return null;
    this.pos = fraction.end;
    return { k: 'mixed', whole: whole.v, num: fraction.num, den: fraction.den };
  }

  private group(): Expr {
    this.expectOp('(');
    const inner = this.expr();
    this.expectOp(')');
    return inner;
  }

  private startsFactor(): boolean {
    const tok = this.peek();
    if (!tok) return false;
    return tok.t !== 'op' || tok.v === '(';
  }

  private enter(): void {
    this.depth++;
    if (this.depth > MAX_DEPTH) throw new ExpressionError('Too deep');
  }

  private peek(): Token | undefined {
    return this.tokens[this.pos];
  }

  private peekOp(): string | null {
    const tok = this.peek();
    return tok?.t === 'op' ? tok.v : null;
  }

  private take(): Token {
    const tok = this.peek();
    if (!tok) throw new ExpressionError('Unexpected end');
    this.pos++;
    return tok;
  }

  private expectOp(v: string): void {
    if (this.peekOp() !== v) throw new ExpressionError(`Expected ${v}`);
    this.pos++;
  }
}

/** Tokens a mixed number may follow; anything else keeps the old reading. */
const MIXED_MAY_FOLLOW = new Set(['+', '-', '±', '*', '(', '[', '=', ',', ':', ';']);

const FRACTION_SHAPES = [
  ['num', '/', 'num'],
  ['frac', '(', 'num', ')', '(', 'num', ')'],
] as const;

/** The whole numerator and denominator of `a/b` or `\frac{a}{b}` at `start`, with the index after it. */
function readFraction(
  tokens: readonly Token[],
  start: number,
): { num: string; den: string; end: number } | null {
  for (const shape of FRACTION_SHAPES) {
    const digits: string[] = [];
    const fits = shape.every((want, i) => {
      const tok = tokens[start + i];
      if (want === 'num') {
        if (tok?.t !== 'num' || !tok.whole) return false;
        digits.push(tok.v);
        return true;
      }
      return want === 'frac'
        ? tok?.t === 'fn' && tok.v === 'frac'
        : tok?.t === 'op' && tok.v === want;
    });
    if (fits)
      return { num: digits[0] as string, den: digits[1] as string, end: start + shape.length };
  }
  return null;
}

function negate(e: Expr): Expr {
  if (e.k === 'prod') return { ...e, neg: !e.neg };
  return { k: 'prod', neg: true, num: [e], den: [] };
}
