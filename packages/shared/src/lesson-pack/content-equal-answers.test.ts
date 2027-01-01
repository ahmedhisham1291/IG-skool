// The rule of docs/adr/0145 over every typed question under content/: an equal answer in other
// words is right, the question typed back is not, and the keypad types every key.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { keypadCanType, keypadSpelling } from '../keypad.ts';
import { mark } from '../marking/index.ts';
import { type ExactKey, type NumericKey } from '../marking/index.ts';
import { calculate } from '../marking/calculation.ts';
import { normaliseUnit } from '../marking/text.ts';
import { shownExpressions, takesEqualForms } from '../marking/wanted-form.ts';
import { keyedNumberText } from './key-text.ts';

const CONTENT = new URL('../../../../content/', import.meta.url);

type Typed = { ref: string; stem_md: string; file: string } & (
  { type: 'numeric'; answer_key: NumericKey } | { type: 'exact'; answer_key: ExactKey }
);

const QUESTIONS = readdirSync(CONTENT, { recursive: true, encoding: 'utf8' })
  .filter((file) => /(?:^|\/)(?:pack|unit-test)\.json$/.test(file))
  .sort()
  .flatMap((file) => {
    const { questions = [] } = JSON.parse(readFileSync(new URL(file, CONTENT), 'utf8')) as {
      questions?: (Typed | { type: 'mcq' })[];
    };
    return questions.flatMap((q) => (q.type === 'mcq' ? [] : [{ ...q, file }]));
  });

const marked = (q: Typed, text: string) =>
  mark({ type: q.type, marks: 1, stem_md: q.stem_md }, q.answer_key, { text });
const where = (q: Typed, text: string) => `${q.file} ${q.ref}: ${text}`;
const isOpen = (q: Typed) =>
  takesEqualForms(q.answer_key.form ?? null) &&
  !(q.type === 'numeric' && q.answer_key.kind === 'bearing');

/** The keyed number as typed, with a unit where the key asks for one. */
function numberWithUnit(key: NumericKey, write = (n: string) => n): string {
  const unit = key.unit_required ? ` ${key.units?.[0]}` : '';
  return write(keyedNumberText(key)) + unit;
}

/** A question to solve an inequality, whatever its key says: the answer is `x > -4`, not `x > 3-7`. */
const solvesInequality = (q: Typed) =>
  q.type === 'exact' &&
  /\bsolve\b/i.test(q.stem_md) &&
  /[<>≤≥]/.test(q.answer_key.accepted[0] as string);

/** Each number of a keyed answer, with the answer that has other text in its place. */
function keyedNumbers(q: Typed): { value: number; put: (text: string) => string }[] {
  if (q.type === 'numeric') return [{ value: q.answer_key.value, put: (text) => text }];
  const first = q.answer_key.accepted[0] as string;
  if (!/[<>≤≥]/.test(first))
    return [{ value: Number(/-?[\d.]+/.exec(first)?.[0]), put: (text) => text }];
  return [...first.matchAll(/-?\d+(?:\.\d+)?/g)].map((m) => ({
    value: Number(m[0]),
    put: (text) => first.slice(0, m.index) + text + first.slice(m.index + m[0].length),
  }));
}

describe('answers equal to a key in content/', { timeout: 240_000 }, () => {
  it('takes a sum with the value of every numeric key, unless the question shows one', () => {
    const missed = QUESTIONS.flatMap((q) => {
      if (q.type !== 'numeric' || !isOpen(q) || shownExpressions(q.stem_md).length > 0) return [];
      const text = numberWithUnit(q.answer_key, (n) => `3 x (${n}) ÷ 3`);
      return marked(q, text).isCorrect ? [] : [where(q, text)];
    });
    expect(missed).toEqual([]);
  });

  it('refuses the calculation a question shows', () => {
    const leaked = QUESTIONS.flatMap((q) => {
      if (q.type !== 'numeric') return [];
      const shown = [...q.stem_md.matchAll(/\$([^$]+)\$/g)].map((m) => m[1] as string);
      return shown
        .filter((text) => /\\times|\\div|\d *[+-] *\d|sqrt|\^/.test(text) && !/10\^/.test(text))
        .filter((text) => text.length <= 200 && marked(q, text).isCorrect)
        .map((text) => where(q, text));
    });
    expect(leaked).toEqual([]);
    const own = QUESTIONS.filter(
      (q) =>
        q.type === 'numeric' &&
        shownExpressions(q.stem_md).some(
          (e) => Math.abs((calculate(e)?.value ?? Infinity) - q.answer_key.value) < 1e-9,
        ),
    );
    expect(own.length).toBeGreaterThan(100);
  });

  it('refuses a one-step sum where the lesson teaches the arithmetic (docs/adr/0147)', () => {
    let tried = 0;
    let inequalities = 0;
    const leaked = QUESTIONS.flatMap((q) => {
      if (q.answer_key.form !== 'number' && !solvesInequality(q)) return [];
      if (solvesInequality(q)) inequalities++;
      const list = q.type === 'exact' && q.answer_key.accepted.find((f) => /^[-\d., ]+,/.test(f));
      if (list) {
        tried++;
        const text = list.replace(/-?\d+/g, (n) => `3 × (${n}) ÷ 3`);
        return marked(q, text).feedback === 'wrong_form' ? [] : [where(q, text)];
      }
      const numbers = [...new Set(q.stem_md.match(/\d+(?:\.\d+)?/g) ?? [])].map(Number);
      const sums = numbers.flatMap((a) =>
        numbers.flatMap((b) => [
          [`${a} + ${b}`, a + b],
          [`${a} - ${b}`, a - b],
          [`${a} × ${b}`, a * b],
          [`${a} × ${b} ÷ 1`, a * b],
          [`(${a} + ${b}) - 0`, a + b],
        ]),
      ) as [string, number][];
      return keyedNumbers(q).flatMap(({ value: wanted, put }) => {
        // Two sums that always have the value of the key, whatever the numbers of the question.
        const always: [string, number][] = [
          [`${wanted + 1} - 1`, wanted],
          [`3 × (${wanted}) ÷ 3`, wanted],
        ];
        return [...sums, ...always]
          .filter(([, value]) => Math.abs(value - wanted) < 1e-9)
          .flatMap(([sum]) => {
            tried++;
            const { isCorrect, feedback } = marked(q, put(sum));
            return isCorrect || feedback !== 'wrong_form'
              ? [where(q, `${put(sum)} ${feedback}`)]
              : [];
          });
      });
    });
    expect(leaked).toEqual([]);
    expect(tried).toBeGreaterThan(500);
    expect(inequalities).toBeGreaterThan(20);
  });

  it('has a keypad that types every key, but for spellings of the web and of LaTeX', () => {
    const missing = QUESTIONS.flatMap((q) => {
      const forms = q.type === 'exact' ? q.answer_key.accepted : [numberWithUnit(q.answer_key)];
      return (
        forms
          // The dots after a list and LaTeX are extra spellings of a form that can be typed.
          .filter((form) => !/[\\…]/.test(form))
          .filter((form) => !keypadCanType(keypadSpelling(form)) || !marked(q, form).isCorrect)
          .map((form) => where(q, form))
      );
    });
    expect(missing).toEqual([]);
  });
});

describe('amounts in another unit in content/ (docs/adr/0148)', { timeout: 240_000 }, () => {
  /** The keyed number in every unit of its kind, with whether it may be given in that unit. */
  const ONE_IN: Record<string, [string, number][]> = {
    cm: [
      ['mm', 10],
      ['m', 0.01],
      ['km', 0.00001],
    ],
    m: [
      ['cm', 100],
      ['mm', 1000],
      ['km', 0.001],
    ],
    mm: [
      ['cm', 0.1],
      ['m', 0.001],
    ],
    km: [
      ['m', 1000],
      ['cm', 100_000],
    ],
    'cm^2': [
      ['mm^2', 100],
      ['m^2', 0.0001],
    ],
    'm^2': [
      ['cm^2', 10_000],
      ['mm^2', 1_000_000],
    ],
    'mm^2': [['cm^2', 0.01]],
    'cm^3': [
      ['ml', 1],
      ['L', 0.001],
      ['mm^3', 1000],
      ['m^3', 0.000001],
    ],
    'm^3': [
      ['L', 1000],
      ['cm^3', 1_000_000],
    ],
    kg: [
      ['g', 1000],
      ['t', 0.001],
    ],
    g: [
      ['kg', 0.001],
      ['mg', 1000],
    ],
    l: [
      ['ml', 1000],
      ['cm^3', 1000],
    ],
    ml: [
      ['L', 0.001],
      ['cm^3', 1],
    ],
    min: [
      ['s', 60],
      ['h', 1 / 60],
    ],
    s: [['min', 1 / 60]],
    h: [
      ['min', 60],
      ['s', 3600],
    ],
    'km/h': [['m/s', 1000 / 3600]],
  };

  it('takes the equal amount unless the question names its unit, and never a wrong factor', () => {
    const wrong: string[] = [];
    let [taken, kept] = [0, 0];
    for (const q of QUESTIONS) {
      if (q.type !== 'numeric' || !q.answer_key.units || q.answer_key.value === 0) continue;
      const { units, unit_asked, written_as } = q.answer_key;
      const others = ONE_IN[normaliseUnit(units[0] as string)];
      if (!others || written_as) continue;
      const value = Number(keyedNumberText(q.answer_key));
      for (const [unit, factor] of others) {
        const text = (by: number) => `${Number((value * factor * by).toPrecision(15))} ${unit}`;
        // A value that does not end in this unit cannot be typed.
        if (text(1).length > 22) continue;
        if (marked(q, text(1)).isCorrect === (unit_asked === true)) wrong.push(where(q, text(1)));
        if (unit_asked) kept++;
        else taken++;
        for (const by of [10, 0.1, 100, 0.01, -1])
          if (marked(q, text(by)).isCorrect) wrong.push(where(q, text(by)));
      }
    }
    expect(wrong).toEqual([]);
    expect(taken).toBeGreaterThan(300);
    expect(kept).toBeGreaterThan(1000);
  });
});
