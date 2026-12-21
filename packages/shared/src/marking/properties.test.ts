import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { normaliseExact } from './exact.ts';
import { mark } from './mark.ts';
import { roundToDecimalPlaces, roundToSigFigs } from './numbers.ts';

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
