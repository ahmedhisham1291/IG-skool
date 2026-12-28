// The LaTeX of a typed answer, for the live preview and for the answer after marking. No typed
// character may be missing from it: after Check the kid sees only this drawing. The signs the
// marking engine reads (packages/shared/src/marking) are drawn as what they are, and any other
// character as plain text. The text is untrusted: a LaTeX special character is always escaped.
import { MAX_ANSWER_LENGTH } from '@ig-skool/shared';

/** Every character LaTeX gives a meaning is here, so none of them reaches `plainText`. */
const SIGNS: Record<string, string> = {
  '\\': '\\backslash ',
  '{': '\\{',
  '}': '\\}',
  $: '\\$',
  '%': '\\%',
  '#': '\\#',
  '&': '\\&',
  _: '\\_',
  '~': '\\sim ',
  '^': '\\hat{}',
  '*': '\\times ',
  '×': '\\times ',
  '✕': '\\times ',
  '·': '\\cdot ',
  '⋅': '\\cdot ',
  '∙': '\\cdot ',
  '÷': '\\div ',
  π: '\\pi ',
  // The micro sign and the Greek letter: one unit prefix.
  µ: '\\mu ',
  μ: '\\mu ',
  '±': '\\pm ',
  '≤': '\\le ',
  '≥': '\\ge ',
  '⩽': '\\leqslant ',
  '⩾': '\\geqslant ',
  '≠': '\\ne ',
  '≈': '\\approx ',
  '-': '-',
  '−': '-',
  '–': '-',
  '—': '-',
  '‐': '-',
  '‑': '-',
};

/** Characters that mean the same to LaTeX as to the kid. */
const AS_TYPED = /[A-Za-z0-9.,:+=<>!£€/()]/;

/** After one of these a `/` has nothing above it. */
const OPERATOR = /^(?:[+\-=,<>:]|\\(?:times|cdot|div|pm|le|ge|leqslant|geqslant|ne|approx) )$/;

const SUPERSCRIPTS = '⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺';
const PRIMES: Record<string, string> = { "'": "'", '’': "'", '‘': "'", '′': "'", '″': "''" };

const VULGAR_FRACTIONS: Record<string, readonly [number, number]> = {
  '½': [1, 2],
  '⅓': [1, 3],
  '⅔': [2, 3],
  '¼': [1, 4],
  '¾': [3, 4],
  '⅕': [1, 5],
  '⅖': [2, 5],
  '⅗': [3, 5],
  '⅘': [4, 5],
  '⅙': [1, 6],
  '⅚': [5, 6],
  '⅛': [1, 8],
  '⅜': [3, 8],
  '⅝': [5, 8],
  '⅞': [7, 8],
};

const EMPTY = '\\square ';

/** A bracketed group without its brackets, for the parts of a fraction. */
function bare(latex: string): string {
  const m = /^\\left\((.*)\\right\)$/.exec(latex);
  return m?.[1] ?? latex;
}

/** Stands for the caret in the text the preview reads; no key and no keyboard types it. */
const CARET = '\uE000';

/** A number in Western, Arabic or Persian digits, with the caret anywhere inside it. */
const DIGIT = '0-9\u0660-\u0669\u06f0-\u06f9';
const NUMBER = new RegExp(
  `^(?:[${DIGIT}][${DIGIT}${CARET}]*(?:[.\u066b][${DIGIT}${CARET}]*)?|[.\u066b]${CARET}?[${DIGIT}][${DIGIT}${CARET}]*)`,
);

/**
 * Characters LaTeX has no sign for, as plain text. KaTeX has no size for the letters of other
 * alphabets, so they stand beside an invisible digit that keeps them off a fraction's bar.
 */
function plainText(chars: string): string {
  const text = `\\text{${chars}}`;
  return /^[ -~]*$/.test(chars) ? text : `\\vphantom{0}${text}`;
}

/** What KaTeX cannot draw by itself: a control character, half a pair, an accent with no letter. */
const UNDRAWABLE = /^[\0-\x1f\x7f-\x9f\ud800-\udfff\u0300-\u036f]$/;

class Reader {
  i = 0;
  constructor(
    private readonly s: string,
    private readonly caret: string,
  ) {}

  /** The caret when it stands here: it belongs to the atom beside it, never to a fraction bar. */
  private caretHere(): string {
    if (this.peek() !== CARET) return '';
    this.i++;
    return this.caret;
  }

  peek(): string | undefined {
    const code = this.s.codePointAt(this.i);
    return code === undefined ? undefined : String.fromCodePoint(code);
  }

  private atEnd(): boolean {
    return (this.peek() ?? ')') === ')';
  }

  /** Steps over spaces; answers the caret when it stood among them. */
  private skipSpaces(): string {
    let caret = '';
    for (let c = this.peek(); c !== undefined && (c === CARET || /\s/.test(c)); c = this.peek()) {
      if (c === CARET) caret = this.caret;
      this.i++;
    }
    return caret;
  }

  /** Steps over a fraction bar and the spaces before it; null, without a step, when none is next. */
  private bar(): { caret: string } | null {
    const start = this.i;
    const caret = this.skipSpaces();
    const c = this.peek();
    if (c === '/' || c === '∕') {
      this.i++;
      return { caret };
    }
    this.i = start;
    return null;
  }

  private denominator(): string {
    const caret = this.skipSpaces();
    return caret && this.atEnd() ? caret : caret + bare(this.factor());
  }

  /** A sequence of factors and operators up to a closing bracket or the end. */
  expr(): string {
    let out = '';
    let prev: string | null = null;
    while (this.i < this.s.length && this.peek() !== ')') {
      const bar = this.bar();
      if (bar) {
        const above: string = (prev === null ? '' : bare(prev)) + bar.caret;
        out = out.slice(0, out.length - (prev?.length ?? 0));
        out += `\\frac{${above || EMPTY}}{${this.denominator()}}`;
        prev = null;
        continue;
      }
      const f = this.factor();
      out += f;
      prev = OPERATOR.test(f.replace(this.caret, '')) || f === '\\,' ? null : f;
    }
    return out;
  }

  /** What stands raised after an atom: a power, a degree sign, primes, superscripts. */
  private raisedPart(): string | null {
    const c = this.peek();
    if (c === undefined) return null;
    if (c === '°') {
      this.i++;
      return '^{\\circ}';
    }
    const run = (part: (char: string) => string | undefined) => {
      let latex = '';
      for (let next = this.peek(); next !== undefined; next = this.peek()) {
        const drawn = part(next);
        if (drawn === undefined) break;
        latex += drawn;
        this.i++;
      }
      return latex;
    };
    const primes = run((char) => PRIMES[char]);
    if (primes) return primes;
    const power = run((char) => {
      const at = SUPERSCRIPTS.indexOf(char);
      return at < 0 ? undefined : '0123456789-+'[at];
    });
    return power ? `^{${power}}` : null;
  }

  /** An atom with what stands raised after it. LaTeX takes one power, so a second one is nested. */
  factor(): string {
    let out = this.atom() + this.caretHere();
    let raised = out.startsWith('^');
    for (;;) {
      let part: string | null;
      if (this.peek() === '^') {
        this.i++;
        part = `^{${this.atom(true)}}`;
      } else {
        part = this.raisedPart();
      }
      if (part === null) return out;
      out = (raised ? `{${out}}` : out) + part + this.caretHere();
      raised = raised || part.startsWith('^');
    }
  }

  private root(sign: string): string {
    if (this.peek() !== '(') return `${sign}{${this.atom(true)}}`;
    this.i++;
    const inner = this.expr();
    if (this.peek() === ')') this.i++;
    return `${sign}{${inner || EMPTY}}`;
  }

  /** The characters from here on that LaTeX has no sign for, together, so that a word stays one. */
  private others(): string {
    let chars = '';
    for (let c = this.peek(); c !== undefined && isOther(c); c = this.peek()) {
      chars += c;
      this.i += c.length;
    }
    return plainText(chars);
  }

  atom(bare = false): string {
    const caret = this.caretHere();
    // A caret that ends its group (`(3+|)`) stands alone.
    if (caret) return this.atEnd() ? caret : caret + this.atom(bare);
    const c = this.peek();
    if (c === undefined || c === ')') return EMPTY;
    const num = NUMBER.exec(this.s.slice(this.i))?.[0];
    if (num) {
      this.i += num.length;
      return num
        .replace(/[^0-9.\uE000]+/g, (digits) => plainText(digits))
        .replace(CARET, () => this.caret);
    }
    const raised = this.raisedPart();
    if (raised !== null) return raised;
    if (isOther(c)) return this.others();
    this.i += c.length;
    if (c === '(') {
      const inner = this.expr();
      if (this.peek() === ')') this.i++;
      const body = inner || EMPTY;
      return bare ? body : `\\left(${body}\\right)`;
    }
    if (c === '√') return this.root('\\sqrt');
    if (c === '∛') return this.root('\\sqrt[3]');
    if (/\s/.test(c)) return '\\,';
    if (UNDRAWABLE.test(c)) return EMPTY;
    const vulgar = VULGAR_FRACTIONS[c];
    if (vulgar) return `\\frac{${vulgar[0]}}{${vulgar[1]}}`;
    return SIGNS[c] ?? c;
  }
}

/** Whether a character has no drawing of its own, so that it is shown as plain text. */
function isOther(c: string): boolean {
  return !(
    c === CARET ||
    c === '√' ||
    c === '∛' ||
    c === '∕' ||
    c === '°' ||
    c in SIGNS ||
    c in PRIMES ||
    c in VULGAR_FRACTIONS ||
    SUPERSCRIPTS.includes(c) ||
    AS_TYPED.test(c) ||
    UNDRAWABLE.test(c) ||
    /\s/.test(c)
  );
}

/**
 * LaTeX for the live preview of an answer; open brackets show as if closed. With `caret`, its LaTeX
 * is drawn at `at`, the end of the text by default.
 */
export function answerToLatex(text: string, caret = '', at = text.length): string {
  const plain = text.slice(0, MAX_ANSWER_LENGTH);
  const s = caret ? plain.slice(0, at) + CARET + plain.slice(at) : plain;
  const reader = new Reader(s, caret);
  let out = '';
  // A stray `)` ends expr early: keep reading past it.
  while (reader.i < s.length) {
    out += reader.expr();
    if (reader.peek() === ')') {
      out += ')';
      reader.i++;
    }
  }
  return out.replace(/\s+$/, '');
}
