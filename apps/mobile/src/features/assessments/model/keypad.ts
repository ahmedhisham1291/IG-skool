// The maths keypad: what each key adds to the answer text, and the LaTeX of the live preview.
// Answers are plain text the marking engine reads (`3/4`, `2^(3)`, `√(2)`, `5π`); keys type at the
// caret, which the arrow keys move, and roots and powers open a bracket that `)` closes.
import { MAX_ANSWER_LENGTH } from '@ig-skool/shared';

export type KeypadKey =
  | { kind: 'insert'; text: string }
  | { kind: 'fraction' }
  | { kind: 'power' }
  | { kind: 'root' }
  | { kind: 'close' }
  | { kind: 'delete' }
  | { kind: 'move'; by: 'left' | 'right' };

/** A typed answer and where the next key types; at its end while `caret` is not set. */
export interface TypedAnswer {
  text: string;
  caret?: number;
}

/** Brackets opened and not yet closed. */
export function openBrackets(text: string): number {
  let open = 0;
  for (const c of text) {
    if (c === '(') open++;
    else if (c === ')' && open > 0) open--;
  }
  return open;
}

/** The pieces one tap adds, removes or steps over: a whole `√(`, `^(` or `^(2)` at once. */
const PIECE_BEFORE = /(?:√\(|\^\(2\)|\^\()$/;
const PIECE_AFTER = /^(?:√\(|\^\(2\)|\^\()/;

const TYPES = { fraction: '/', power: '^(', root: '√(' } as const;

/** What a key types at the caret; `)` only where a bracket is still open. */
function typedBy(key: Exclude<KeypadKey, { kind: 'delete' | 'move' }>, text: string): string {
  if (key.kind === 'insert') return key.text;
  if (key.kind === 'close') return openBrackets(text) > 0 ? ')' : '';
  return TYPES[key.kind];
}

/** The answer after a key. The caret is left out at the end of the text, where it usually is. */
export function pressKey(answer: TypedAnswer, key: KeypadKey): TypedAnswer {
  const { text } = answer;
  const at = Math.min(answer.caret ?? text.length, text.length);
  const [before, after] = [text.slice(0, at), text.slice(at)];
  const result = (left: string, right: string): TypedAnswer =>
    right === '' ? { text: left } : { text: left + right, caret: left.length };

  if (key.kind === 'move' && key.by === 'right') {
    const step = PIECE_AFTER.exec(after)?.[0].length ?? 1;
    return result(text.slice(0, at + step), text.slice(at + step));
  }
  if (key.kind === 'move' || key.kind === 'delete') {
    const left = before.slice(0, Math.max(0, at - (PIECE_BEFORE.exec(before)?.[0].length ?? 1)));
    return result(left, key.kind === 'delete' ? after : text.slice(left.length));
  }
  const left = before + typedBy(key, text);
  return left.length + after.length > MAX_ANSWER_LENGTH ? answer : result(left, after);
}

/** The text sent for marking: trimmed, with open brackets closed. */
export function finalAnswer(text: string): string {
  const trimmed = text.trim();
  return trimmed + ')'.repeat(openBrackets(trimmed));
}

// Preview -----------------------------------------------------------------------------------

const LATEX_SPECIAL: Record<string, string> = {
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
  '÷': '\\div ',
  π: '\\pi ',
  '±': '\\pm ',
  '≤': '\\le ',
  '≥': '\\ge ',
  '°': '^{\\circ}',
  '-': '-',
  '−': '-',
};

/** A bracketed group without its brackets, for the parts of a fraction. */
function bare(latex: string): string {
  const m = /^\\left\((.*)\\right\)$/.exec(latex);
  return m?.[1] ?? latex;
}

/** Stands for the caret in the text the preview reads; no key and no keyboard types it. */
const CARET = '\uE000';

/** A number, with the caret anywhere inside it. */
const NUMBER = /^(?:\d[\d\uE000]*(?:\.[\d\uE000]*)?|\.\uE000?\d[\d\uE000]*)/;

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
    return this.s[this.i];
  }

  /** A sequence of factors and operators up to a closing bracket or the end. */
  expr(): string {
    let out = '';
    let prev: string | null = null;
    while (this.i < this.s.length && this.peek() !== ')') {
      const c = this.peek();
      if (c === '/' && prev !== null) {
        this.i++;
        const den = bare(this.factor());
        out = out.slice(0, out.length - prev.length) + `\\frac{${bare(prev)}}{${den}}`;
        prev = null;
        continue;
      }
      const f = this.factor();
      out += f;
      prev = f;
      if (/^[+\-=,<>:]$|^\\(?:times|div|pm|le|ge) $|^\s$/.test(f)) prev = null;
    }
    return out;
  }

  /** An atom with an optional power. */
  factor(): string {
    const base = this.atom() + this.caretHere();
    if (this.peek() === '^') {
      this.i++;
      return `${base}^{${this.atom(true)}}`;
    }
    return base;
  }

  atom(bare = false): string {
    const caret = this.caretHere();
    // A caret that ends its group (`(3+|)`) stands alone.
    if (caret) return (this.peek() ?? ')') === ')' ? caret : caret + this.atom(bare);
    const c = this.peek();
    if (c === undefined) return '\\square ';
    const num = NUMBER.exec(this.s.slice(this.i))?.[0];
    if (num) {
      this.i += num.length;
      return num.replace(CARET, () => this.caret);
    }
    this.i++;
    if (c === '(') {
      const inner = this.expr();
      if (this.peek() === ')') this.i++;
      const body = inner || '\\square ';
      return bare ? body : `\\left(${body}\\right)`;
    }
    if (c === '√') {
      if (this.peek() === '(') {
        this.i++;
        const inner = this.expr();
        if (this.peek() === ')') this.i++;
        return `\\sqrt{${inner || '\\square '}}`;
      }
      return `\\sqrt{${this.atom(true)}}`;
    }
    if (c === ' ') return '\\,';
    if (/[A-Za-z]/.test(c)) return c;
    return LATEX_SPECIAL[c] ?? (/[0-9.,:+=<>!'²³£€]/.test(c) ? c : '');
  }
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
