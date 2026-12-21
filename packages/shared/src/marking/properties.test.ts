import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { toAsciiDigits } from '../digits.ts';
import { COMPARATIVE_WORDS, type ComparativeWord } from './comparative.ts';
import { normaliseExact } from './exact.ts';
import { mark } from './mark.ts';
import { roundToDecimalPlaces, roundToSigFigs } from './numbers.ts';
import { markNumeric, markNumericAsTyped } from './numeric.ts';
import type { NumericKey } from './schemas.ts';
import { dropFinalFullStop } from './text.ts';

const RUNS = { numRuns: 300 };

// A small expression tree, rendered in many styles. Every rendering of one tree must normalise the same.
type Tree =
  | { k: 'num'; v: string }
  | { k: 'sym'; v: 'x' | 'y' | 'a' | 'π' }
  | { k: 'sum'; terms: Tree[] }
  | { k: 'prod'; factors: Tree[] }
  | { k: 'neg'; inner: Tree }
  | { k: 'pow'; base: Tree; exp: number }
  | { k: 'sqrt'; arg: Tree }
  | { k: 'frac'; num: Tree; den: Tree };

const leaf: fc.Arbitrary<Tree> = fc.oneof(
  fc.integer({ min: 2, max: 99 }).map((n) => ({ k: 'num' as const, v: String(n) })),
  fc.constantFrom('0.5', '2.25', '10.1').map((v) => ({ k: 'num' as const, v })),
  fc.constantFrom('x', 'y', 'a', 'π').map((v) => ({ k: 'sym' as const, v })),
);

const { tree } = fc.letrec<{ tree: Tree }>((tie) => ({
  tree: fc.oneof(
    { depthSize: 'small', withCrossShrink: true },
    leaf,
    fc
      .array(tie('tree'), { minLength: 2, maxLength: 3 })
      .map((terms) => ({ k: 'sum' as const, terms })),
    fc
      .array(tie('tree'), { minLength: 2, maxLength: 3 })
      .map((factors) => ({ k: 'prod' as const, factors })),
    tie('tree').map((inner) => ({ k: 'neg' as const, inner })),
    fc
      .tuple(leaf, fc.integer({ min: 2, max: 9 }))
      .map(([base, exp]) => ({ k: 'pow' as const, base, exp })),
    tie('tree').map((arg) => ({ k: 'sqrt' as const, arg })),
    fc.tuple(tie('tree'), tie('tree')).map(([num, den]) => ({ k: 'frac' as const, num, den })),
  ),
})) as { tree: fc.Arbitrary<Tree> };

/** Renders a tree with choices taken from `pick`, which returns an index below `n`. */
function render(t: Tree, pick: (n: number) => number): string {
  const choose = <T>(options: readonly T[]): T => options[pick(options.length)] as T;
  const shuffle = <T>(list: readonly T[]): T[] => {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = pick(i + 1);
      [copy[i], copy[j]] = [copy[j] as T, copy[i] as T];
    }
    return copy;
  };
  const group = (s: string): string => `(${s})`;
  switch (t.k) {
    case 'num':
      return t.v.includes('.') ? choose([t.v, `${t.v}0`]) : t.v;
    case 'sym':
      return t.v === 'π' ? choose(['π', 'pi', '\\pi ']) : choose([t.v, t.v.toUpperCase()]);
    case 'sum':
      return shuffle(t.terms)
        .map((term) => (term.k === 'sum' ? group(render(term, pick)) : render(term, pick)))
        .join(choose(['+', ' + ']));
    case 'neg':
      return `-${group(render(t.inner, pick))}`;
    case 'pow': {
      const base = render(t.base, pick);
      const exp = String(t.exp);
      const sup = '⁰¹²³⁴⁵⁶⁷⁸⁹'[t.exp] as string;
      return `${t.base.k === 'num' ? group(base) : base}${choose([`^${exp}`, `^{${exp}}`, `**${exp}`, sup])}`;
    }
    case 'sqrt':
      return choose([
        `√(${render(t.arg, pick)})`,
        `sqrt(${render(t.arg, pick)})`,
        `\\sqrt{${render(t.arg, pick)}}`,
      ]);
    case 'frac':
      return choose([
        `\\frac{${render(t.num, pick)}}{${render(t.den, pick)}}`,
        `${group(render(t.num, pick))}/${group(render(t.den, pick))}`,
      ]);
    case 'prod': {
      const parts = shuffle(t.factors).map((f) => {
        const text = render(f, pick);
        return f.k === 'sum' || f.k === 'neg' || f.k === 'frac' ? group(text) : text;
      });
      return parts.reduce((acc, part) => {
        // Side by side, digits would merge, and an x between numbers reads as a times sign.
        const digitClash =
          (/[\d.]$/.test(acc) && /^[\d.]/.test(part)) ||
          (/[\d.)]$/.test(acc) && /^[xX]/.test(part)) ||
          (/[xX]$/.test(acc) && /^[\d.(]/.test(part));
        const sep = digitClash ? choose(['*', ' × ']) : choose(['*', ' × ', '·', '', ' ']);
        return acc + (digitClash && sep === '' ? '*' : sep) + part;
      });
    }
  }
}

const picker = fc.infiniteStream(fc.nat({ max: 1000 })).map((stream) => {
  const it = stream[Symbol.iterator]();
  return (n: number) => (it.next().value as number) % n;
});

describe('properties: exact', () => {
  it('every rendering of one expression has the same normal form', () => {
    fc.assert(
      fc.property(tree, picker, picker, (t, p1, p2) => {
        expect(normaliseExact(render(t, p1))).toBe(normaliseExact(render(t, p2)));
      }),
      RUNS,
    );
  });

  it('normalising is idempotent for readable expressions', () => {
    fc.assert(
      fc.property(tree, picker, (t, p) => {
        const once = normaliseExact(render(t, p));
        expect(normaliseExact(once)).toBe(once);
      }),
      RUNS,
    );
  });

  it('a rendering marks correct against another rendering of the same tree', () => {
    fc.assert(
      fc.property(tree, picker, picker, (t, p1, p2) => {
        const result = mark(
          { type: 'exact', marks: 1 },
          { accepted: [render(t, p1)] },
          { text: render(t, p2) },
        );
        expect(result.isCorrect).toBe(true);
      }),
      RUNS,
    );
  });
});

describe('properties: numeric', () => {
  const value = fc.double({ min: -1e9, max: 1e9, noNaN: true, noDefaultInfinity: true });
  const nonZero = value.filter((v) => Math.abs(v) > 1e-6);

  it('the value written by JavaScript is always correct', () => {
    fc.assert(
      fc.property(value, (v) => {
        expect(
          mark({ type: 'numeric', marks: 1 }, { value: v }, { text: String(v) }).isCorrect,
        ).toBe(true);
      }),
      RUNS,
    );
  });

  it('the value rounded to n significant figures is correct for sig_figs n', () => {
    fc.assert(
      fc.property(nonZero, fc.integer({ min: 1, max: 10 }), (v, sf) => {
        const text = roundToSigFigs(v, sf).toPrecision(sf);
        const result = mark({ type: 'numeric', marks: 1 }, { value: v, sig_figs: sf }, { text });
        expect(result.feedback).toBe('correct');
      }),
      RUNS,
    );
  });

  it('the value rounded to n decimal places is correct for decimal_places n', () => {
    fc.assert(
      fc.property(value, fc.integer({ min: 0, max: 6 }), (v, dp) => {
        const text = roundToDecimalPlaces(v, dp).toFixed(dp);
        const result = mark(
          { type: 'numeric', marks: 1 },
          { value: v, decimal_places: dp },
          { text },
        );
        expect(result.feedback).toBe('correct');
      }),
      RUNS,
    );
  });

  it('a value outside an absolute tolerance is wrong', () => {
    fc.assert(
      fc.property(
        fc.double({ min: -1e6, max: 1e6, noNaN: true }),
        fc.double({ min: 0.001, max: 100, noNaN: true }),
        (v, tol) => {
          const text = String(v + tol * 2);
          const result = mark(
            { type: 'numeric', marks: 1 },
            { value: v, tolerance: { abs: tol } },
            { text },
          );
          expect(result.isCorrect).toBe(false);
        },
      ),
      RUNS,
    );
  });
});

describe('properties: any answer', () => {
  const keys = [
    [
      {
        type: 'mcq',
        marks: 2,
        options: [
          { id: 'a', text_md: '' },
          { id: 'b', text_md: '' },
        ],
      },
      { correct: 'a' },
    ],
    [
      { type: 'numeric', marks: 2 },
      { value: 3.5, units: ['cm'], sig_figs: 2 },
    ],
    [
      { type: 'exact', marks: 2 },
      { accepted: ['2sqrt(3)'], units: ['m'] },
    ],
  ] as const;

  it('never throws and gives all or nothing', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...keys),
        fc.anything(),
        fc.string({ maxLength: 60 }),
        ([q, key], junk, text) => {
          for (const answer of [junk, { text }, { choice: text }]) {
            const result = mark(q, key, answer);
            expect(result.marksAwarded).toBe(result.isCorrect ? 2 : 0);
            expect(result.maxMarks).toBe(2);
          }
        },
      ),
      RUNS,
    );
  });

  it('an mcq answer is correct exactly when it is the key', () => {
    const ids = fc.uniqueArray(fc.stringMatching(/^[a-z]{1,3}$/), { minLength: 2, maxLength: 6 });
    fc.assert(
      fc.property(ids, fc.nat(), fc.nat(), (list, k, c) => {
        const options = list.map((id) => ({ id, text_md: id }));
        const correct = list[k % list.length] as string;
        const choice = list[c % list.length] as string;
        const result = mark({ type: 'mcq', marks: 1, options }, { correct }, { choice });
        expect(result.isCorrect).toBe(choice === correct);
      }),
      RUNS,
    );
  });
});

// docs/adr/0119: `markNumericAsTyped` is the engine as it was before the `comparatives` field.
describe('properties: a comparative word after a numeric answer', () => {
  const comparativeKey = fc.record({
    value: fc.oneof(
      fc.integer({ min: 0, max: 99999 }),
      fc.constantFrom(4, 4.5, 37.5, 2.5, 0.4, 1000, 4500, 400000, 12345, -4, 4000, 100),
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
  const leadForm = fc.constantFrom('', '', 'x =', 'more', 'less', '-', '+', 'EGP', 'at least');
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
      })
      .map((r) => {
        const value = String(key.value);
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
        expect(found.head).not.toMatch(/^[^\d]*[-−]/);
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
  });
});
