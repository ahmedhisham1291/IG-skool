// Whether what a check works out is what the answer key says.
import type { ExactKey, NumericKey } from '../../marking/index.ts';
import type { AuthoredQuestion } from '../../lesson-pack/question.ts';
import { dropEnd, leadingNumber, signedAt } from '../plain-text.ts';
import { readNumber, type Worked } from './worked.ts';

type Keyed = Pick<AuthoredQuestion, 'type' | 'answer_key' | 'options'>;

/** The room a numeric key leaves around its value. */
function room(key: NumericKey): number {
  const v = Math.abs(key.value);
  if (key.tolerance) return 'abs' in key.tolerance ? key.tolerance.abs : key.tolerance.rel * v;
  if (key.decimal_places !== undefined) return 0.5 * 10 ** -key.decimal_places;
  if (key.sig_figs !== undefined && v > 0)
    return 0.5 * 10 ** (Math.floor(Math.log10(v)) + 1 - key.sig_figs);
  return 0;
}
const close = (a: number, b: number, by = 0) =>
  Math.abs(a - b) <= by + 1e-9 * Math.max(1, Math.abs(b));

/** Plain characters for LaTeX and typed signs, no spaces: options and results are compared so. */
const plain = (text: string) =>
  dropEnd(
    text
      .replace(/\\leq?(?![a-z])/g, '≤')
      .replace(/\\geq?(?![a-z])/g, '≥')
      .replace(/\\lt(?![a-z])/g, '<')
      .replace(/\\gt(?![a-z])/g, '>')
      .replace(/[−–]/g, '-')
      .replace(/\\[ ,;!]|[$\s{}]/g, ''),
    '.',
  );
/** The numbers of an option, with their signs; a minus between two numbers is a dash. */
export function numbersIn(text: string): number[] {
  const t = text
    .replace(/[−–]/g, '-')
    .replace(/\\d?frac\{(\d+)\}\{(\d+)\}/g, '$1/$2')
    .replace(/[$\s{}]/g, '');
  return [...t.matchAll(/(\d+)\/(\d+)|\d+(?:\.\d+)?/g)].map((m) => {
    const value = m[1] && m[2] ? Number(m[1]) / Number(m[2]) : Number(m[0]);
    return signedAt(t, m.index) ? -value : value;
  });
}
const turnOf = (text: string) =>
  /anti-?clockwise/i.test(text)
    ? 'anticlockwise'
    : /clockwise/i.test(text)
      ? 'clockwise'
      : undefined;

function saysNumbers(option: string, w: Extract<Worked, { numbers: number[] }>): boolean {
  const turn = turnOf(option);
  // 90° one way is 270° the other way.
  const other = w.turn && turn && turn !== w.turn;
  const wanted = other ? [360 - (w.numbers[0] ?? 0), ...w.numbers.slice(1)] : w.numbers;
  const inOrder = (v: readonly number[]) => (w.ordered ? v : [...v].sort((a, b) => a - b));
  const [a, b] = [inOrder(numbersIn(option)), inOrder(wanted)];
  return a.length === b.length && a.every((v, i) => close(v, b[i] ?? Number.NaN));
}

/** The number an accepted form stands for, its unit left out; NaN when it is not one. */
export const acceptedNumber = (form: string) => {
  const whole = readNumber(
    form
      .replace(/\\d?frac\{(\d+)\}\{(\d+)\}/g, ' $1/$2')
      .replace(/\$/g, '')
      .trim(),
  );
  if (!Number.isNaN(whole)) return whole;
  const { number, rest } = leadingNumber(form.trim());
  return /^[\p{L}°]/u.test(rest) ? readNumber(number) : Number.NaN;
};

function exactSays(key: ExactKey, w: Worked): boolean {
  if ('number' in w) return key.accepted.some((a) => close(acceptedNumber(a), w.number));
  if ('numbers' in w)
    return key.accepted.some((a) => {
      const found =
        a
          .replace(/[−–]/g, '-')
          .match(/-?\d+(?:\.\d+)?/g)
          ?.map(Number) ?? [];
      return (
        found.length === w.numbers.length &&
        found.every((v, i) => close(v, w.numbers[i] ?? Number.NaN))
      );
    });
  if ('text' in w) return key.accepted.some((a) => plain(a) === plain(w.text));
  return 'words' in w ? key.accepted.some((a) => says(a, w)) : true;
}

/** Whether an option of a multiple-choice question says what was worked out. */
function says(option: string, w: Worked): boolean {
  if ('fact' in w) return true;
  if ('text' in w) return plain(option) === plain(w.text);
  if ('number' in w) return acceptsNumber(option, w.number);
  if ('numbers' in w) return saysNumbers(option, w);
  let from = 0;
  const text = option.toLowerCase().replace(/\$/g, '');
  return w.words.every((word) => {
    const i = text.indexOf(word.toLowerCase(), from);
    from = i + word.length;
    return i >= 0;
  });
}
const acceptsNumber = (option: string, v: number) =>
  close(acceptedNumber(option), v) ||
  (numbersIn(option).length === 1 && numbersIn(option).some((x) => close(x, v)));

const show = (w: Worked) =>
  'number' in w
    ? String(Math.round(w.number * 1e6) / 1e6)
    : 'numbers' in w
      ? w.numbers.join(', ')
      : 'text' in w
        ? w.text
        : 'words' in w
          ? w.words.join(' … ')
          : '';

/** Null when the key agrees with the figure; else what is wrong. */
export function keyProblem(q: Keyed, w: Worked): string | null {
  if ('fact' in w)
    return q.type === 'mcq'
      ? null
      : 'a check that is only true or false is for a multiple-choice question';
  if (q.type === 'mcq') {
    const key = q.answer_key as { correct: string };
    const options = q.options ?? [];
    const right = options.find((o) => o.id === key.correct);
    if (!right || !says(right.text_md, w))
      return `the figure gives ${show(w)}, and the right option does not say so`;
    const other = options.find((o) => o.id !== key.correct && says(o.text_md, w));
    return other ? `the figure gives ${show(w)}, and option ${other.id} says so too` : null;
  }
  if (q.type === 'exact')
    return exactSays(q.answer_key as ExactKey, w)
      ? null
      : `the figure gives ${show(w)}, and the key does not accept it`;
  const key = q.answer_key as NumericKey;
  if (!('number' in w)) return 'the figure gives no single number for this numeric key';
  return close(w.number, key.value, room(key))
    ? null
    : `the figure gives ${show(w)}, and the key says ${key.value}`;
}
