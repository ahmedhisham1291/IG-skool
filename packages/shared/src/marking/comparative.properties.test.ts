// Properties of a comparative word after a numeric answer (docs/adr/0119), run with generated keys
// and answers. `markNumericAsTyped` is the engine as it was before the `comparatives` field.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { toAsciiDigits } from '../digits.ts';
import { COMPARATIVE_WORDS, type ComparativeWord } from './comparative.ts';
import { markNumeric, markNumericAsTyped } from './numeric.ts';
import type { NumericKey } from './schemas.ts';
import { cleanMathText, dropFinalFullStop } from './text.ts';

const RUNS = { numRuns: 300 };

describe('properties: a comparative word after a numeric answer', () => {
  const comparativeKey = fc.record({
    value: fc.oneof(
      fc.integer({ min: 0, max: 99999 }),
      fc.constantFrom(
        4,
        4.5,
        37.5,
        2.5,
        0.4,
        1000,
        4500,
        400000,
        12345,
        -4,
        -2.5,
        -1000,
        4000,
        100,
      ),
    ),
    units: fc.constantFrom(
      [],
      ['players'],
      ['cm'],
      ['minutes', 'min'],
      ['goals', 'more', 'more goals'],
      ['more players'],
      ['%'],
      ['EGP'],
    ),
    unit_required: fc.boolean(),
    allow_fraction: fc.boolean(),
  });
  const listed = fc.subarray([...COMPARATIVE_WORDS], { minLength: 1, maxLength: 3 });
  const anyWord = fc.constantFrom(...COMPARATIVE_WORDS, 'More', 'LESS', 'larger', 'most');
  const script = fc.constantFrom(0, 0x0660, 0x06f0);
  const inScript = (text: string, zero: number): string =>
    zero === 0 ? text : text.replace(/[0-9]/g, (d) => String.fromCharCode(zero + Number(d)));
  const tailForm = fc.constantFrom(
    '',
    '',
    '½',
    '1/2',
    '×10^3',
    'x 10^2',
    '/2',
    '.5',
    ',000',
    '500',
    'e3',
    '-1',
    'than 3',
    'players',
    'cm',
    'kg',
    'min',
    'more',
    'fewer',
  );
  const leadForm = fc.constantFrom(
    '',
    '',
    'x =',
    'more',
    'less',
    '-',
    '–',
    '—',
    '‐',
    '‑',
    '±',
    '+',
    'EGP',
    'at least',
  );
  const separator = fc.constantFrom(' ', '  ', '\t');

  // The keyed value, split anywhere, with words, units and number forms around a word (mostly a
  // listed one, so that the leaks of the reviews are reached in a few hundred runs).
  const answer = (key: { value: number; units: readonly string[] }, words: string[]) =>
    fc
      .record({
        cut: fc.nat(),
        whole: fc.boolean(),
        lead: leadForm,
        word: fc.oneof({ weight: 3, arbitrary: fc.constantFrom(...words) }, anyWord),
        unitFirst: fc.boolean(),
        tail: fc.array(
          fc.oneof(tailForm, fc.constantFrom(...words), fc.constantFrom(...key.units, 'x')),
          { maxLength: 2 },
        ),
        tailScript: script,
        headScript: script,
        sep: separator,
        stop: fc.constantFrom('', '.'),
        minus: fc.constantFrom('-', '−', '–', '—', '‐', '‑'),
      })
      .map((r) => {
        const value = String(key.value).replace(/^-/, r.minus);
        const cut = r.whole ? value.length : 1 + (r.cut % Math.max(1, value.length - 1));
        const unit = r.unitFirst ? (key.units[0] ?? '') : '';
        const tail = [r.whole ? '' : value.slice(cut), ...r.tail].join(' ');
        const parts = [r.lead, inScript(value.slice(0, cut), r.headScript), unit, r.word];
        parts.push(inScript(tail, r.tailScript));
        return `${parts.filter((p) => p.trim() !== '').join(r.sep)}${r.stop}`;
      });

  const withKey = fc
    .tuple(comparativeKey, listed)
    .chain(([key, words]) =>
      fc.tuple(
        fc.constant({ ...key, units: [...key.units] } as NumericKey),
        fc.constant(words),
        answer(key, words),
      ),
    );

  /** The one comparative word of the answer as whitespace-separated tokens, or null. */
  function oneWord(text: string) {
    const tokens = toAsciiDigits(dropFinalFullStop(text.trim(), true)).split(/\s+/);
    const isWord = (t: string) =>
      (COMPARATIVE_WORDS as readonly string[]).includes(t.toLowerCase());
    const inside = tokens.flatMap((t) => t.split(/[^\p{L}]+/u)).filter(isWord);
    const at = tokens.findIndex(isWord);
    if (inside.length !== 1 || at < 1) return null;
    return {
      word: (tokens[at] as string).toLowerCase() as ComparativeWord,
      head: tokens.slice(0, at).join(' '),
      tail: tokens.slice(at + 1).join(' '),
    };
  }

  it('a key without the field marks exactly as before', () => {
    fc.assert(
      fc.property(withKey, ([key, , text]) => {
        expect(markNumeric(key, text)).toEqual(markNumericAsTyped(key, text));
      }),
      RUNS,
    );
  });

  it('nothing right as typed is refused, and its verdict is kept', () => {
    fc.assert(
      fc.property(withKey, ([key, comparatives, text]) => {
        const before = markNumericAsTyped(key, text);
        const after = markNumeric({ ...key, comparatives }, text);
        if (before.correct) expect(after).toEqual(before);
        if (!['wrong_unit', 'invalid'].includes(before.feedback)) expect(after).toEqual(before);
      }),
      RUNS,
    );
  });

  it('a new acceptance has one listed word and a number right before it on its own', () => {
    fc.assert(
      fc.property(withKey, ([key, comparatives, text]) => {
        if (!markNumeric({ ...key, comparatives }, text).correct) return;
        if (markNumericAsTyped(key, text).correct) return;
        const found = oneWord(text);
        expect(found).not.toBeNull();
        if (!found) return;
        expect(comparatives).toContain(found.word);
        expect(cleanMathText(found.head)).not.toMatch(/^[^\d]*[-±]/);
        if (found.tail === '') {
          expect(markNumericAsTyped(key, found.head).correct).toBe(true);
        } else {
          expect(markNumericAsTyped({ ...key, unit_required: false }, found.head).correct).toBe(
            true,
          );
          expect(markNumericAsTyped(key, `${found.head} ${found.tail}`).correct).toBe(true);
        }
      }),
      { numRuns: 2000 },
    );
    // Close to the usual 5 seconds on a busy CI machine that measures coverage.
  }, 30_000);
});
