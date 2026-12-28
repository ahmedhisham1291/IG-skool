// The maths keypad: what each key adds to the answer text. Its drawing as maths is answerLatex.ts.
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
