// A crafted long text cannot hold the server or a phone up (CodeQL, "polynomial regular expression"):
// the schemas refuse it, and what reads texts takes it in a few milliseconds even without them.
import { describe, expect, it } from 'vitest';
import { figureKeyProblem } from './check/index.ts';
import { acceptedNumber } from './check/key.ts';
import { figureCheckSchema } from './check/schema.ts';
import { readNumber } from './check/worked.ts';
import { readDrawnFigure } from './client.ts';
import { typedNumber } from './compile/text.ts';
import { describeFigure } from './describe/index.ts';
import { Pen } from './pen.ts';
import { dropEnd, findFraction } from './plain-text.ts';
import { holdUnits, textWidth } from './scene.ts';
import { type DrawnFigure, drawnFigureSchema } from './schema/drawn.ts';
import { figureSchema, type Figure } from './schema/index.ts';
import { figureNumbers } from './secrecy.ts';
import { draw, example, refusal } from '../../test/figures.ts';

const LONG = 50_000;
/**
 * On these texts the patterns this code once had took about a second each. One pass takes a few
 * milliseconds, and up to 30 on a CI machine that measures coverage at the same time.
 */
const QUICK_MS = 100;
/** The best of three runs, so that a busy machine does not fail the test. */
function quickly<T>(work: () => T): T {
  let [best, result] = [Infinity, work()];
  for (let i = 0; i < 3 && best >= QUICK_MS; i++) {
    const start = performance.now();
    result = work();
    best = Math.min(best, performance.now() - start);
  }
  expect(best).toBeLessThan(QUICK_MS);
  return result;
}
const HOSTILE: [string, string][] = [
  ['zeros', '0'.repeat(LONG)],
  ['zeros and a letter', `${'0'.repeat(LONG)}x`],
  ['slashes', '/'.repeat(LONG)],
  ['fractions', '1/1 '.repeat(LONG / 4)],
  ['a star and spaces', `*${' '.repeat(LONG)}\n`],
  ['a zero and spaces', `0${' '.repeat(LONG)}!`],
  ['zeros and spaces', '0 '.repeat(LONG / 2)],
  ['exclamation marks', `${'!'.repeat(LONG)}a`],
  ['dots', '.'.repeat(LONG)],
  ['minus signs', '-'.repeat(LONG)],
];
const drawnTable = (title: string): DrawnFigure => ({
  v: 1,
  figure: { kind: 'table', title, rows: [['a', 'b']], heads: 'top' },
});

describe('a hostile text of 50,000 characters', () => {
  it.each(HOSTILE)('%s: is measured and drawn at once (scene.ts, pen.ts)', (_, text) => {
    quickly(() => textWidth(text, 13));
    quickly(() => new Pen({ width: 312, fontScale: 1 }).text([0, 0], text));
    quickly(() => holdUnits(text));
  });

  it.each(HOSTILE)('%s: is described at once (describe/charts.ts)', (_, title) => {
    const axis = { min: 0, max: 5, step: 1, zigzag: true };
    const bars = {
      kind: 'bars',
      title,
      categories: ['a', 'b'],
      y: axis,
      form: 'single',
      direction: 'up',
      series: [{ values: [1, 2] }],
    } as const;
    const figure = { ...bars, categories: [...bars.categories], series: [{ values: [1, 2] }] };
    quickly(() => describeFigure({ v: 1, figure }));
  });

  it.each(HOSTILE)('%s: is read as a machine step at once (check/sets.ts)', (_, step) => {
    const figure: Figure = {
      kind: 'machine',
      machine: { form: 'steps', input: 'x', steps: [step], output: 'y', reverse: false },
    };
    const key = { type: 'numeric', answer_key: { value: 1 }, options: null } as const;
    quickly(() => figureKeyProblem(figure, { measure: 'output', input: 7 }, key));
  });

  it.each(HOSTILE)('%s: is read as a number, a key and an option at once', (_, text) => {
    quickly(() => readNumber(text));
    quickly(() => typedNumber(text));
    quickly(() => acceptedNumber(text));
    quickly(() => figureNumbers(drawnTable(text)));
    const figure = figureSchema.parse({
      kind: 'pattern',
      pattern: { form: 'sticks', sides: 3, counts: [1, 2, 3] },
    });
    const options = [
      { id: 'a', text_md: text },
      { id: 'b', text_md: '3' },
    ];
    const mcq = { type: 'mcq' as const, answer_key: { correct: 'a' }, options };
    quickly(() => figureKeyProblem(figure, { pattern_rule: { times: 2, plus: 1 } }, mcq));
    quickly(() => figureKeyProblem(figure, { measure: 'pattern_step' }, mcq));
  });

  it.each(HOSTILE)('%s: is refused by every schema at once', (_, text) => {
    expect(quickly(() => readDrawnFigure(drawnTable(text)))).toBeNull();
    expect(quickly(() => figureCheckSchema.safeParse({ by_eye: text })).success).toBe(false);
    const q = example('bars-discrete');
    expect(
      quickly(() => refusal({ ...q, figure: { ...(q.figure as object), title: text } })),
    ).not.toBe('');
  });
});

describe('the length of a text', () => {
  /** Every text of a value, each in turn replaced by a longer one. */
  function* lengthened(value: unknown, longer: (t: string) => string): Generator<unknown> {
    if (typeof value === 'string') yield longer(value);
    else if (Array.isArray(value)) {
      for (const [i, v] of value.entries())
        for (const w of lengthened(v, longer))
          yield value.map((x, k): unknown => (k === i ? w : x));
    } else if (value && typeof value === 'object')
      for (const [k, v] of Object.entries(value))
        for (const w of lengthened(v, longer)) yield { ...value, [k]: w };
  }
  const refs = [
    'grid-reflection',
    'bars-dual',
    'freq-polygon-compare',
    'line-two',
    'pie-missing-angle',
    'scatter-estimate',
    'stem-back-to-back',
    'table-two-way',
    'nl-read',
    'shape-exterior',
    'lines-corresponding',
    'bearing-journey',
    'solid-compound-prism',
    'net-cylinder-length',
    'net-which-cube',
    'views-count',
    'tree-probability',
    'tree-factor',
    'machine-output',
    'spinner-fair',
    'bricks-decimals',
    'strips-multiplier',
    'pattern-tiles',
    'outcomes-dice',
    'family-flow',
    'venn-count',
  ];

  it.each(refs)('%s: any text over 80 characters is refused, spaces included', (ref) => {
    const author = example(ref).figure;
    const drawn = draw(author as Parameters<typeof draw>[0]);
    let tried = 0;
    for (const longer of [(t: string) => t + 'a'.repeat(81), (t: string) => t + ' '.repeat(81)]) {
      for (const f of lengthened(author, longer)) {
        tried++;
        expect(figureSchema.safeParse(f).success).toBe(false);
      }
      for (const f of lengthened(drawn, longer))
        expect(drawnFigureSchema.safeParse(f).success).toBe(false);
    }
    expect(tried).toBeGreaterThan(0);
  });
});

describe('plain-text', () => {
  it('finds the first fraction and drops an ending', () => {
    expect(findFraction('/ a 3 3/4 m and 1/2')).toEqual({
      start: 6,
      end: 9,
      top: '3',
      bottom: '4',
    });
    expect(findFraction('12/34', 0)).toEqual({ start: 0, end: 5, top: '12', bottom: '34' });
    expect(findFraction('km/h 3/ /4')).toBeNull();
    expect(dropEnd('Sales are up!..', '.!')).toBe('Sales are up');
    expect(acceptedNumber('45 cm²')).toBe(45);
    expect(acceptedNumber('−3 1/2 m')).toBe(-3.5);
    expect(acceptedNumber('3 + x')).toBeNaN();
  });
});
