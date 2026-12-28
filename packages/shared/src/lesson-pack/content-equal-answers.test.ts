// The rule of docs/adr/0145 over every typed question under content/: an equal answer in other
// words is right, the question typed back is not, and the keypad types every key.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { keypadCanType, keypadSpelling } from '../keypad.ts';
import { mark } from '../marking/index.ts';
import { type ExactKey, type NumericKey } from '../marking/index.ts';
import { calculate } from '../marking/calculation.ts';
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

describe('answers equal to a key in content/', { timeout: 60_000 }, () => {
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

  it('refuses a one-step sum where the lesson teaches the arithmetic (docs/adr/0146)', () => {
    let tried = 0;
    const leaked = QUESTIONS.flatMap((q) => {
      if (q.answer_key.form !== 'number') return [];
      const list = q.type === 'exact' && q.answer_key.accepted.find((f) => /^[-\d., ]+,/.test(f));
      if (list) {
        tried++;
        const text = list.replace(/-?\d+/g, (n) => `3 × (${n}) ÷ 3`);
        return marked(q, text).feedback === 'wrong_form' ? [] : [where(q, text)];
      }
      const wanted =
        q.type === 'numeric'
          ? q.answer_key.value
          : Number(/-?[\d.]+/.exec(q.answer_key.accepted[0] as string)?.[0]);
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
      // A sum that always has the value of the key, whatever the numbers of the question.
      sums.push([`${wanted + 1} - 1`, wanted], [`3 × (${wanted}) ÷ 3`, wanted]);
      return sums
        .filter(([, value]) => Math.abs(value - wanted) < 1e-9)
        .flatMap(([text]) => {
          tried++;
          const { isCorrect, feedback } = marked(q, text);
          return isCorrect || feedback !== 'wrong_form' ? [where(q, `${text} ${feedback}`)] : [];
        });
    });
    expect(leaked).toEqual([]);
    expect(tried).toBeGreaterThan(500);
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
