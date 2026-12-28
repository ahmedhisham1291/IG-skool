// An answer is judged by its maths, not its spelling (docs/adr/0145).
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { mark } from './mark.ts';
import { type ExactKey, type NumericKey, numericKeySchema } from './schemas.ts';

const numeric = (key: NumericKey, text: string, stem_md?: string) =>
  mark({ type: 'numeric', marks: 1, stem_md }, key, { text });
const exact = (key: ExactKey, text: string, stem_md?: string) =>
  mark({ type: 'exact', marks: 1, stem_md }, key, { text });

const CIRCLE = 'A circle has radius $10$ cm. Use $\\pi = 3.14$ to find its area.';

describe('a calculation equal to a numeric key', () => {
  it.each([
    '10x10x3.14',
    '10 × 10 × 3.14',
    '3.14*10*10',
    '3.14 × 10²',
    '10^2 x 3.14',
    '10^(2)×3.14',
    '3.14(10)(10)',
    '(10 × 10)3.14',
    '628 ÷ 2',
    '628/2',
    'A = 10 X 10 X 3.14',
    '10x10x3.14 cm²',
    'π × 10 × 10',
    '1,000 - 686',
    '300 + 14',
    '314.0',
  ])('314: %s passes', (text) => {
    expect(numeric({ value: 314, units: ['cm^2'] }, text, CIRCLE)).toMatchObject({
      isCorrect: true,
      feedback: 'correct',
    });
  });

  it.each([
    '10 x 3.14',
    '10 + 10 x 3.14',
    '2 x 10 x 3.14',
    '10^3 x 3.14',
    '10 x (10 + 3.14)',
    '10x10x3.15',
    '10x10x3.142',
    '313.9',
    '3.14 x 10 x',
    '10x10x3.14=',
    '10 10 3.14',
    '31.4',
  ])('314: %s is refused', (text) => {
    expect(numeric({ value: 314 }, text, CIRCLE).isCorrect).toBe(false);
  });

  it('is not the question typed back, in any order', () => {
    const stem = 'Work out $10 \\times 10 \\times 3.14$.';
    for (const text of ['10x10x3.14', '3.14 × 10 × 10', '100 × 3.14', '10² × 3.14'])
      expect(numeric({ value: 314 }, text, stem)).toMatchObject({
        isCorrect: false,
        feedback: 'wrong_form',
      });
    expect(numeric({ value: 314 }, '314', stem).isCorrect).toBe(true);
    for (const shown of ['Work out 12 × 7.', 'Work out $12$ × $7$.', 'What is $12 \\times 7 = ?$'])
      expect(numeric({ value: 84 }, '12 x 7', shown).feedback).toBe('wrong_form');
    expect(
      numeric({ value: 84 }, '12 x 7', 'A box holds $12$ eggs. How many in $7$?').isCorrect,
    ).toBe(true);
  });

  it('follows the rounding the question asks for', () => {
    const key = { value: 78.5398, decimal_places: 1 };
    expect(numeric(key, '3.14 × 5 × 5').isCorrect).toBe(true);
    expect(numeric(key, 'π × 5²').feedback).toBe('precision');
    expect(numeric(key, '78.54').feedback).toBe('precision');
    expect(numeric(key, '3.14 × 5 × 4').feedback).toBe('incorrect');
    const big = { value: 314.159, decimal_places: 1 };
    expect(numeric(big, '3.142 × 100').isCorrect).toBe(true);
    // A sum is right only when its own value is: 3.14 instead of π comes to 314 and 565.2.
    for (const text of ['3.14 × 10 × 10', '314', '314.0'])
      expect(numeric(big, text).isCorrect, text).toBe(false);
    for (const text of ['3.14 x 6 x 6 x 5', '565.2'])
      expect(numeric({ value: 565.4867, decimal_places: 1 }, text).feedback, text).toBe(
        'incorrect',
      );
    expect(numeric({ value: 15.708, decimal_places: 2 }, '3.14x5').isCorrect).toBe(false);
    expect(numeric({ value: 153.938, sig_figs: 3 }, '22/7 × 7 × 7').isCorrect).toBe(true);
  });

  it('keeps the form a question asks for in words', () => {
    const decimal = 'Rehab buys $3$ of $8$ equal parts. Write this as a decimal.';
    for (const text of ['3/8', '3 ÷ 8', '3 × 0.125'])
      expect(numeric({ value: 0.375 }, text, decimal).feedback).toBe('wrong_form');
    expect(numeric({ value: 0.375 }, '0.375', decimal).isCorrect).toBe(true);
    expect(numeric({ value: 0.375, form: 'decimal' }, '3 ÷ 8').feedback).toBe('wrong_form');
    expect(numeric({ value: 45, kind: 'bearing' }, '30 + 15').feedback).toBe('wrong_form');
    expect(numeric({ value: 0.4 }, '3/5').feedback).toBe('incorrect');
  });

  it('never lets letters vanish', () => {
    for (const text of ['not 0', '0 apples', 'x-x', '0x', '0^0 - 1'])
      expect(numeric({ value: 0 }, text).isCorrect, text).toBe(false);
    expect(numeric({ value: 0, units: ['cm'] }, '0 kg').isCorrect).toBe(false);
    expect(numeric({ value: 5 }, '5 + 0 apples').isCorrect).toBe(false);
    expect(numeric({ value: 314 }, '0^0 + 313').isCorrect).toBe(false);
  });

  it('does not take the bullets of a list for a sum the question shows', () => {
    const stem = 'Count the scores over 30.\n- $1 \\mid 2$ and 8\n- 1 is the key';
    expect(numeric({ value: 7 }, '3 + 4', stem).isCorrect).toBe(true);
  });

  it('asks for a unit as before', () => {
    const key = { value: 24, units: ['cm^2'], unit_required: true };
    expect(numeric(key, '6 x 4').feedback).toBe('missing_unit');
    expect(numeric(key, '6 x 4 cm²').isCorrect).toBe(true);
    expect(numeric(key, '6 x 4 cm').isCorrect).toBe(false);
  });
});

describe('a lesson that teaches the arithmetic or the form (docs/adr/0147)', () => {
  it('asks for the final number: no sum, in any stem', () => {
    const stem = 'I think of a number. I multiply it by $3$, then add $4$. The answer is $25$.';
    for (const text of ['(25 - 4)/3', '21/3', '3 + 4', '14 - 7'])
      for (const result of [
        numeric({ value: 7, form: 'number' }, text, stem),
        exact({ accepted: ['7', 'x = 7'], form: 'number' }, text, stem),
      ])
        expect(result, text).toMatchObject({ isCorrect: false, feedback: 'wrong_form' });
    for (const text of ['7', 'x = 7', '7.0'])
      expect(numeric({ value: 7, form: 'number' }, text, stem).isCorrect, text).toBe(true);
  });

  it('asks every number of a list to be finished', () => {
    const cases: [string[], string[], string[]][] = [
      [
        ['21, 14, 49'],
        ['21, 14, 49', '21,14,49', '21, 14 and 49'],
        ['84 x 3/12, 84 x 2/12, 84 x 7/12', '21, 14, 7 x 7'],
      ],
      [
        ['±9', '9, -9', '-9, 9'],
        ['±9', '-9, 9', '9 or -9', 'x = ±9'],
        ['√81, -√81', '3 x 3, -9'],
      ],
      [['6, -7', '-7, 6'], ['6, -7', '-7, 6'], ['12/2, -14/2']],
    ];
    for (const [accepted, right, wrong] of cases) {
      for (const text of right)
        expect(exact({ accepted, form: 'number' }, text).isCorrect, text).toBe(true);
      for (const text of wrong)
        expect(exact({ accepted, form: 'number' }, text), text).toMatchObject({
          isCorrect: false,
          feedback: 'wrong_form',
        });
    }
  });

  it('refuses a sum under ±, which is compared as written (docs/adr/0145)', () => {
    const key: ExactKey = { accepted: ['±9', '9, -9'], form: 'number' };
    expect(exact(key, '±√81').isCorrect).toBe(false);
  });

  it('takes a finished fraction or mixed number, never the sum', () => {
    const key: NumericKey = {
      value: 73.5,
      allow_fraction: true,
      form: 'number',
      written_as: ['decimal', 'mixed_number', 'simplest_fraction'],
    };
    for (const text of ['73.5', '73.50', '73 1/2', '147/2'])
      expect(numeric(key, text).isCorrect, text).toBe(true);
    for (const text of ['245 x 3/10', '735/10', '24.5 x 3', '70 + 3.5'])
      expect(numeric(key, text), text).toMatchObject({ isCorrect: false, feedback: 'wrong_form' });
  });

  it('takes a whole number whatever the way of writing asked for', () => {
    const key: NumericKey = { value: 3, allow_fraction: true, written_as: ['mixed_number'] };
    expect(numeric(key, '3').isCorrect).toBe(true);
    expect(numeric(key, '6/2').isCorrect).toBe(false);
    expect(numericKeySchema.safeParse({ value: 2.5, written_as: ['mixed_number'] }).success).toBe(
      false,
    );
    expect(numericKeySchema.safeParse({ value: 2.5, written_as: ['decimal'] }).success).toBe(true);
  });

  it.each([
    [['mixed_number'], ['17 1/2', '17½', '17 2/4', '17\\frac{1}{2}'], ['17.5', '35/2']],
    [['fraction'], ['35/2', '70/4', '(35/2)'], ['17.5', '17 1/2']],
    [['simplest_fraction'], ['35/2', '\\frac{35}{2}'], ['70/4', '17.5', '17 1/2']],
    [
      ['fraction', 'mixed_number'],
      ['35/2', '17 1/2'],
      ['17.5', '17.50'],
    ],
    [['decimal'], ['17.5', '17.50'], ['35/2', '17 1/2']],
  ] as const)('written as %j', (written_as, right, wrong) => {
    const key = { value: 17.5, allow_fraction: true, written_as: [...written_as] };
    for (const text of right) expect(numeric(key, text).isCorrect, text).toBe(true);
    for (const text of wrong)
      expect(numeric(key, text), text).toMatchObject({ isCorrect: false, feedback: 'wrong_form' });
    expect(numeric(key, '18 1/2').feedback).toBe('incorrect');
    expect(numeric(key, '16 3/2').isCorrect).toBe(false);
    expect(numeric(key, '10 x 7/4').feedback).toBe('wrong_form');
  });

  it('keeps a plain number generous where the key does not say so', () => {
    expect(numeric({ value: 0.2, allow_fraction: true, form: 'fraction' }, '0.2').isCorrect).toBe(
      true,
    );
    expect(numeric({ value: 0.24, allow_fraction: true, form: 'decimal' }, '6/25').isCorrect).toBe(
      true,
    );
  });
});

describe('a formula equal to an exact key', () => {
  const area = { accepted: ['pir^2'] };
  const stem = 'Write the formula for the area of a circle with radius $r$.';

  it.each([
    'Pi x r^2',
    'r x r x pi',
    'r x r x 3.14',
    'rxrxπ',
    'π × r²',
    'r² × π',
    'r × r × π',
    'πr²',
    'pi r^2',
    'π*r*r',
    '(r)(r)π',
    'π·r·r',
    'A = πr²',
    '3.142r²',
    '22/7 × r × r',
    '2πr² ÷ 2',
    'π(2r)² / 4',
    'πr^(2)',
  ])('πr²: %s passes', (text) => {
    expect(exact(area, text, stem).isCorrect).toBe(true);
  });

  it.each([
    'π × r × 2',
    'πr',
    '2πr',
    'r² + π',
    '(πr)²',
    'π(r + r)',
    'πr³',
    'r^π × r',
    'π^2 r',
    '3.15 × r × r',
    '3.1r²',
    '78.5',
    '3.14',
    'πr² + 1',
    '-πr²',
    'πd²',
    'r²',
    'π × x × r²',
    'x r^2 π',
    'π x x r²',
    'πr² = πr²',
  ])('πr²: %s is refused', (text) => {
    expect(exact(area, text, stem).isCorrect).toBe(false);
  });

  it('keeps x a letter where the key has one, and × for multiplying', () => {
    const key = { accepted: ['3x+6'] };
    for (const text of ['6+3x', '3*x+6', '3 × x + 6', '3(x+2)', 'x+x+x+6', '3x + 2x3'])
      expect(exact(key, text).isCorrect, text).toBe(true);
    for (const text of ['3xx+6', '3x6', '3x²+6', '9x'])
      expect(exact(key, text).isCorrect).toBe(false);
  });

  it('in terms of π: equal with π, never a decimal', () => {
    const key = { accepted: ['20pi'] };
    const circle = 'A circle has diameter $20$ cm. Write its circumference in terms of $\\pi$.';
    for (const text of ['20π', 'π × 20', '2 × 10 × π', '4π × 5', 'π x 20', '40π/2'])
      expect(exact(key, text, circle).isCorrect, text).toBe(true);
    for (const text of ['62.8', '62.83', '20 × 3.14', '20', '20π²', '20 + π', '2π', '20 × 22/7'])
      expect(exact(key, text, circle).isCorrect, text).toBe(false);
    // A name before the answer is not a letter of a formula; "exact" asks for π too.
    for (const stem of ['Find its exact area.', 'Find its area.'])
      for (const text of ['A = 78.5', 'A = 550/7', '78.5'])
        expect(exact({ accepted: ['A = 25π'] }, text, stem).isCorrect, text).toBe(false);
    expect(exact({ accepted: ['x = 2π'] }, 'x = 6.28').isCorrect).toBe(false);
    expect(exact({ accepted: ['A = πr²'] }, 'A = 3.14r²').isCorrect).toBe(true);
    expect(exact({ accepted: ['A = πr²'] }, 'A = 3.14r²', 'Give the exact area.').isCorrect).toBe(
      false,
    );
    const both = { accepted: ['2pir'], form: 'in_terms_of_pi' as const };
    expect(exact(both, 'r × π × 2').isCorrect).toBe(true);
    expect(exact(both, '2 × 3.14 × r').isCorrect).toBe(false);
    expect(exact({ accepted: ['225pi'] }, '15 × 15 × π').isCorrect).toBe(true);
    expect(exact({ accepted: ['225pi'] }, 'π × 15²').isCorrect).toBe(true);
  });

  it('refuses an equal answer where a form is asked, and says why', () => {
    const cases: [string, string, string][] = [
      ['5x', '3x + 2x', 'Simplify $3x + 2x$.'],
      ['5x', '4x + x', 'Simplify $3x + 2x$.'],
      ['3x+6', '3(x+2)', 'Expand $3(x + 2)$.'],
      ['3(x+2)', '3x+6', 'Factorise $3x + 6$.'],
      ['3/4', '6/8', 'Write $0.75$ as a fraction in its simplest form.'],
      ['3/4', '0.75', 'Write $0.75$ as a fraction in its simplest form.'],
      ['5^3', '5 × 5 × 5', 'Write $5 \\times 5 \\times 5$ in index form.'],
      ['5^3', '125', 'Write $5 \\times 5 \\times 5$ in index form.'],
      ['2^2*3*5', '60', 'Write $60$ as a product of prime factors.'],
      ['2^2*3*5', '4 × 15', 'Write $60$ as a product of prime factors.'],
      ['-3', '-5 + 2', 'Work out $-5 + 2$.'],
      ['r^2+r', 'r(r+1)', 'Look at $r(r + 1)$. Write it without brackets.'],
    ];
    for (const [form, text, asked] of cases) {
      expect(exact({ accepted: [form] }, form, asked).isCorrect, form).toBe(true);
      expect(exact({ accepted: [form] }, text, asked), `${asked} ${text}`).toMatchObject({
        isCorrect: false,
        feedback: 'wrong_form',
      });
    }
    expect(exact({ accepted: ['1:2'] }, '2:4', 'Simplify the ratio ${2:4}$.').isCorrect).toBe(
      false,
    );
  });

  it('reads equations, points and lists part by part', () => {
    expect(
      exact({ accepted: ['7', 'x = 7'] }, 'x = 28 ÷ 4', 'Solve $4x + 9 = 37$.').isCorrect,
    ).toBe(true);
    expect(exact({ accepted: ['y = 2x+1'] }, 'y = 1 + x + x').isCorrect).toBe(true);
    expect(exact({ accepted: ['y = 2x+1'] }, '2x + 1 = y').isCorrect).toBe(false);
    expect(exact({ accepted: ['(3,2)'] }, '(6/2, 2)').isCorrect).toBe(true);
    expect(exact({ accepted: ['(3,2)'] }, '(2, 6/2)').isCorrect).toBe(false);
    expect(exact({ accepted: ['(3,2)'] }, '3 + 2').isCorrect).toBe(false);
    expect(exact({ accepted: ['x<=7'] }, 'x ≤ 35/5').isCorrect).toBe(true);
    expect(exact({ accepted: ['x<=7'] }, 'x < 35/5').isCorrect).toBe(false);
    expect(exact({ accepted: ['0,9'] }, 'not 0, 9').isCorrect).toBe(false);
  });

  it('works roots out exactly', () => {
    expect(exact({ accepted: ['4sqrt(k)'] }, '√k + √k + √k + √k').isCorrect).toBe(true);
    expect(exact({ accepted: ['4sqrt(k)'] }, '√(16k)').isCorrect).toBe(true);
    expect(exact({ accepted: ['4sqrt(k)'] }, '√(4k)').isCorrect).toBe(false);
    expect(exact({ accepted: ['sqrt(t)+8'] }, '√(t+64)').isCorrect).toBe(false);
    expect(exact({ accepted: ['sqrt(t)+8'] }, '√t + √64').isCorrect).toBe(true);
  });
});

describe('the comparison itself', () => {
  type Term = [number, number, number];
  const term = fc.tuple(
    fc.integer({ min: 1, max: 9 }),
    fc.integer({ min: 0, max: 3 }),
    fc.integer({ min: 0, max: 2 }),
  );
  // In whole numbers of any size: 9 × 37^11 is past 2^53, where a plain number drops a 1.
  const value = (terms: Term[], r: bigint, h: bigint) =>
    terms.reduce((sum, [c, i, j]) => sum + BigInt(c) * r ** BigInt(i) * h ** BigInt(j), 0n);
  const powers = (terms: Term[]) => terms.map(([c, i, j]) => `${c}r^${i}h^${j}`).join('+');
  const factors = (terms: Term[]) =>
    [...terms]
      .reverse()
      .map(([c, i, j]) => [...'h'.repeat(j), c, ...'r'.repeat(i)].join('×'))
      .join(' + ');

  it('agrees with the values of the two sides', () => {
    fc.assert(
      fc.property(
        fc.array(term, { minLength: 1, maxLength: 4 }),
        fc.array(term, { minLength: 1, maxLength: 4 }),
        (a, b) => {
          const key = { accepted: [powers(a)] };
          expect(exact(key, factors(a)).isCorrect).toBe(true);
          // Coefficients stay below 37, so 37 and 37^4 tell any two such sums apart.
          const same = value(a, 37n, 37n ** 4n) === value(b, 37n, 37n ** 4n);
          expect(exact(key, factors(b)).isCorrect).toBe(same);
        },
      ),
      {
        numRuns: 500,
        // Two sums one apart, above 2^53: plain numbers call them equal (seed 386928728 in CI).
        examples: [
          [
            [
              [9, 3, 2],
              [1, 0, 0],
            ],
            [
              [9, 3, 2],
              [2, 0, 0],
            ],
          ],
        ],
      },
    );
  });

  it('reads hostile question texts quickly', () => {
    for (const stem of ['as a ', 'as a or a ', '1+', '$1+', '- ', '\\pi =', '(', 'x '].map((s) =>
      s.repeat(50_000),
    )) {
      const start = performance.now();
      numeric({ value: 314 }, '10x10x3.14', stem);
      exact({ accepted: ['pir^2'] }, 'r x r x pi', stem);
      expect(performance.now() - start, stem.slice(0, 10)).toBeLessThan(400);
    }
  });

  it('refuses hostile answers quickly', () => {
    const attacks = [
      '9^9^9^9^9^9',
      `${'('.repeat(30)}a+b+c+d+e+f${')^60'.repeat(30)}`,
      '(a+b+c+d+e+f+g+h)^60*(a+b+c+d+e+f+g+h)^60',
      '((((9^60)^60)^60)^60)^60',
      `√${'9'.repeat(190)}`,
      '1/(r-r)',
      '1÷0',
      '0^0',
      `${'1/3+'.repeat(49)}1`,
      `${'(1+r)'.repeat(40)}`,
      'r^r^r^r',
      'constructor',
      '__proto__',
      '10x10x3.14'.padEnd(50_000, 'x10'),
    ];
    for (const text of attacks) {
      const start = performance.now();
      for (const key of [{ accepted: ['pir^2'] }, { accepted: ['a+b+c+d+e+f'] }])
        expect(exact(key, text).isCorrect, text.slice(0, 40)).toBe(false);
      expect(numeric({ value: 314, sig_figs: 3 }, text).isCorrect).toBe(false);
      expect(performance.now() - start, text.slice(0, 40)).toBeLessThan(400);
    }
  });
});
