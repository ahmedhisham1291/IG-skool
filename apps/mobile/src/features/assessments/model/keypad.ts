// The maths keypad: what each key adds to the answer text, and the LaTeX of the live preview.
// Answers are plain text the marking engine reads (`3/4`, `2^(3)`, `√(2)`, `5π`); the caret
// stays at the end, and roots and powers open a bracket that `)` closes.
import { MAX_ANSWER_LENGTH } from '@ig-skool/shared';

export type KeypadKey =
  | { kind: 'insert'; text: string }
  | { kind: 'fraction' }
  | { kind: 'power' }
  | { kind: 'root' }
  | { kind: 'close' }
  | { kind: 'delete' };

/** Brackets opened and not yet closed. */
export function openBrackets(text: string): number {
  let open = 0;
  for (const c of text) {
    if (c === '(') open++;
    else if (c === ')' && open > 0) open--;
  }
  return open;
}

/** Characters a single delete removes: a whole `√(` or `^(` at once. */
function deleteLength(text: string): number {
  return /(?:√\(|\^\()$/.test(text) ? 2 : 1;
}

export function applyKey(text: string, key: KeypadKey): string {
  if (key.kind === 'delete') return text.slice(0, Math.max(0, text.length - deleteLength(text)));
  const add =
    key.kind === 'insert'
      ? key.text
      : key.kind === 'fraction'
        ? '/'
        : key.kind === 'power'
          ? '^('
          : key.kind === 'root'
            ? '√('
            : openBrackets(text) > 0
              ? ')'
              : '';
  const next = text + add;
  return next.length > MAX_ANSWER_LENGTH ? text : next;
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

class Reader {
  i = 0;
  constructor(private readonly s: string) {}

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
    const base = this.atom();
    if (this.peek() === '^') {
      this.i++;
      return `${base}^{${this.atom(true)}}`;
    }
    return base;
  }

  atom(bare = false): string {
    const c = this.peek();
    if (c === undefined) return '\\square ';
    const num = /^(\d+(?:\.\d*)?|\.\d+)/.exec(this.s.slice(this.i));
    if (num?.[1]) {
      this.i += num[1].length;
      return num[1];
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

/** LaTeX for the live preview of an answer; open brackets show as if closed. */
export function answerToLatex(text: string): string {
  const s = text.slice(0, MAX_ANSWER_LENGTH);
  const reader = new Reader(s);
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
