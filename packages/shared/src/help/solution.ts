// Help on a typed question before it is answered (docs/adr/0173): the start of its worked solution, cut
// where the answer first shows. The key decides where that is; what is left never holds the answer.
import { type ExactKey, type NumericKey, normaliseExact } from '../marking/index.ts';

// Every repetition has an end, so no text of any length makes the search slow.
const NUMBER =
  /(-\s{0,3})?(?:(\d{1,18})\s{0,3})?\\[dt]?frac\{(\d{1,18})\}\{(\d{1,18})\}|(-\s{0,3})?\d{1,18}(?:[ ,]\d{3}){0,6}(?:\.\d{1,18})?/g;

interface Found {
  at: number;
  end: number;
  value: number;
}

function numbersIn(text: string): Found[] {
  return [...text.matchAll(NUMBER)].map((m) => {
    const [whole, minus, units, top, bottom, minus2] = m;
    const value = bottom
      ? (Number(units ?? 0) + Number(top) / Number(bottom)) * (minus ? -1 : 1)
      : Number(whole.replace(/[\s,-]/g, '')) * (minus2 ? -1 : 1);
    return { at: m.index, end: m.index + whole.length, value };
  });
}

const near = (a: number, b: number, share: number) =>
  Math.abs(a - b) <= Math.max(1e-9, Math.abs(b) * share);

/** What stands before a result: `=`, "about equal", or the stars of bold print. */
const RESULT_BEFORE = /(?:=|\\approx|\\to|\\rightarrow|\*\*)[\s{$]{0,9}$/;

const ALONE_BEFORE = /(?:^|[^$])\$[\s{]{0,9}$/;
const ALONE_AFTER = /^(?:\^\{?\\circ\}?|\\%)?[\s}]*\$/;

/** Where a number of the text gives the answer away, or -1. */
function numericLeak(solution: string, key: NumericKey, stem: string): number {
  const given = numbersIn(stem).map((n) => Math.abs(n.value));
  const wanted = [key.value, -key.value];
  for (const n of numbersIn(solution)) {
    const isResult = RESULT_BEFORE.test(solution.slice(0, n.at));
    // A minus sign may be a subtraction, so the size of the number decides.
    const same = wanted.some((v) => near(n.value, v, 1e-6));
    const unrounded = wanted.some((v) => near(n.value, v, 0.005));
    // A number that stands alone, "it reads $15$", is said as a result even when the question has it.
    if (
      same &&
      ALONE_BEFORE.test(solution.slice(0, n.at)) &&
      ALONE_AFTER.test(solution.slice(n.end))
    )
      return n.at;
    if (same && (isResult || !given.some((g) => near(g, Math.abs(key.value), 1e-6)))) return n.at;
    if (unrounded && isResult) return n.at;
  }
  return -1;
}

/** Letters, digits and signs only, so that two ways to typeset the same words are the same. */
function plain(text: string): string {
  return normaliseExact(text.replace(/[*$]/g, ''))
    .toLowerCase()
    .replace(/[\s{}]/g, '');
}

/** Where an accepted answer begins, or -1: the first math, bold or plain piece that holds one. */
function exactLeak(solution: string, key: ExactKey, stem: string): number {
  const answers = key.accepted.map(plain).filter((a) => a !== '');
  const asked = plain(stem);
  const holds = (text: string) => {
    const p = plain(text);
    return answers.some((a) => p === a || (a.length > 1 && !asked.includes(a) && p.includes(a)));
  };
  if (
    !holds(solution) &&
    !pieces(solution).some((p) => holds(p.text) || holds(afterEquals(p.text)))
  )
    return -1;
  for (const piece of pieces(solution)) {
    if (holds(piece.text)) return piece.at;
    if (holds(afterEquals(piece.text))) return piece.at + piece.text.lastIndexOf('=') + 1;
    // An answer spread over several pieces, such as a list of numbers.
    if (holds(solution.slice(0, piece.at + piece.text.length))) return piece.at;
  }
  return 0;
}

const afterEquals = (text: string) =>
  text.includes('=') ? text.slice(text.lastIndexOf('=') + 1) : '';

/** The text cut at math, bold print and spaces between words, in order. */
function pieces(text: string): { at: number; text: string }[] {
  return [...text.matchAll(/\*\*[^*]+\*\*|\$[^$]+\$|[^\s$*]+/g)].map((m) => ({
    at: m.index,
    text: m[0],
  }));
}

const count = (text: string, what: RegExp) => (text.match(what) ?? []).length;

/** The solution up to `at`, closed with a question mark so that it still typesets; '' when it cannot. */
function cutAt(solution: string, at: number): string {
  let head = solution.slice(0, at);
  if (count(head, /\$/g) % 2 === 1) {
    const from = head.lastIndexOf('$');
    const math = head.slice(from + 1);
    const open = count(math, /(?<!\\)\{/g) - count(math, /(?<!\\)\}/g);
    // Only "... = ?" reads well; a bare start of a formula goes.
    head =
      /(?:=|\\approx)[\s{]{0,9}$/.test(math) && !/\\left|\\begin/.test(math)
        ? `${head}{?}${'}'.repeat(Math.max(0, open))}$`
        : `${head.slice(0, from)}?`;
  } else head = `${head}?`;
  if (count(head, /\*\*/g) % 2 === 1) {
    const stars = head.lastIndexOf('**');
    head = head.slice(0, stars) + head.slice(stars + 2);
  }
  return head.trim();
}

/** The first sentence, or the words before its first colon when it is the only one. */
function firstPart(text: string): string {
  let inMath = false;
  let colon = -1;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '$') inMath = !inMath;
    if (inMath) continue;
    if (c === ':' && colon < 0) colon = i;
    if (c === '\n' && text[i + 1] === '\n') return text.slice(0, i).trim();
    if (c === '.' && /^\.\s+[A-Z$]/.test(text.slice(i, i + 4))) return text.slice(0, i + 1);
  }
  return colon > 0 ? `${text.slice(0, colon).trim()}.` : text;
}

/** Enough to help: a few words, or a calculation of more than one step. */
function useful(text: string): boolean {
  // Between dollar signs stands maths: every second piece.
  const parts = text.split('$');
  const words = parts
    .filter((_, i) => i % 2 === 0)
    .join(' ')
    .split(/[^A-Za-z]/)
    .filter((w) => w.length > 2);
  const steps = parts.filter((_, i) => i % 2 === 1).map((m) => m.split(/[=+]/).length - 1);
  return words.length >= 3 || steps.some((n) => n >= 2);
}

/**
 * One or two steps of help, the second one longer than the first: how to begin, then the method up
 * to the answer. Empty when the solution begins with its answer.
 */
export function helpFromSolution(
  question: { stem_md: string; solution_md: string },
  key: { type: 'numeric'; key: NumericKey } | { type: 'exact'; key: ExactKey },
): string[] {
  const { stem_md: stem, solution_md: solution } = question;
  const leak =
    key.type === 'numeric'
      ? numericLeak(solution, key.key, stem)
      : exactLeak(solution, key.key, stem);
  // An answer that is not found is not proof that it is not there.
  if (leak < 0) return [];
  const method = cutAt(solution, leak);
  if (!useful(method)) return [];
  const first = firstPart(method);
  return first !== method && useful(first) && !first.endsWith('?') ? [first, method] : [method];
}
