// The checks the worked examples do not use: each works out the right number, and only that.
import { describe, expect, it } from 'vitest';
import { figureKeyProblem } from './check/index.ts';
import { figureCheckSchema } from './check/schema.ts';
import { compileFigure, repeatable } from './compile/index.ts';
import { type FigureInput, figureSchema } from './schema/index.ts';

type Key = Parameters<typeof figureKeyProblem>[2];
const numeric = (value: number): Key => ({ type: 'numeric', answer_key: { value }, options: null });
const mcq = (...texts: string[]): Key => ({
  type: 'mcq',
  answer_key: { correct: 'o0' },
  options: texts.map((text_md, i) => ({ id: `o${i}`, text_md })),
});
const problem = (figure: FigureInput, check: unknown, key: Key) =>
  figureKeyProblem(figureSchema.parse(figure), figureCheckSchema.parse(check), key);

const axis = { min: -6, max: 6, step: 1 };
const grid = (more: object) => ({ kind: 'grid', x: axis, y: axis, ...more }) as FigureInput;
const tri = (name: string, points: [number, number][]) => ({ name, points });
const P = tri('P', [
  [1, 1],
  [3, 1],
  [1, 2],
]);
const bars = {
  kind: 'bars',
  categories: ['Mon', 'Tue', 'Wed'],
  y: { min: 0, max: 20, step: 5 },
  series: [{ values: [4, 12, 9] }],
} as FigureInput;
const line = {
  kind: 'line',
  times: ['Jan', 'Feb', 'Mar'],
  y: { min: 0, max: 20, step: 5 },
  series: [{ values: [18, 6, 5] }],
} as FigureInput;
const freq = {
  kind: 'frequency',
  x: { min: 0, max: 30, step: 10 },
  y: { min: 0, max: 10, step: 2 },
  edges: [0, 10, 20, 30],
  bars: [3, 8, 5],
} as FigureInput;
const table = {
  kind: 'table',
  rows: [
    ['Score', 'Frequency'],
    ['1', '2'],
    ['2', '5'],
    ['3', '1'],
  ],
} as FigureInput;
const cuboid = {
  kind: 'solid',
  solid: { form: 'cuboid', width: 2, height: 3, depth: 4 },
} as FigureInput;
const solid = (s: object) => ({ kind: 'solid', solid: s }) as FigureInput;
const net = (s: object) => ({ kind: 'net', net: s }) as FigureInput;
const shape = (...parts: object[]) => ({ kind: 'shape', parts }) as FigureInput;

const RIGHT: [string, FigureInput, unknown, number][] = [
  ['gradient', grid({ lines: [{ m: 2, c: -1 }] }), { measure: 'gradient', of: 0 }, 2],
  ['y-intercept', grid({ lines: [{ m: 2, c: -1 }] }), { measure: 'y_intercept', of: 0 }, -1],
  ['a line of a grid', grid({ lines: [{ m: 2, c: -1 }] }), { measure: 'line_at', x: 3 }, 5],
  ['a bar', bars, { measure: 'value', at: 'Wed' }, 9],
  ['total of a frequency diagram', freq, { measure: 'total' }, 16],
  ['frequency below', freq, { measure: 'frequency_below', at: 20 }, 11],
  ['mean of a frequency table', table, { measure: 'mean' }, 15 / 8],
  ['mode of a frequency table', table, { measure: 'mode' }, 2],
  ['median of a frequency table', table, { measure: 'median' }, 2],
  ['range of a frequency table', table, { measure: 'range' }, 2],
  ['volume of a cuboid', cuboid, { measure: 'volume' }, 24],
  ['surface of a cuboid', cuboid, { measure: 'surface_area' }, 52],
  [
    'volume of a cone',
    solid({ form: 'cone', radius: 3, height: 4 }),
    { measure: 'volume' },
    12 * Math.PI,
  ],
  [
    'surface of a cone',
    solid({ form: 'cone', radius: 3, height: 4 }),
    { measure: 'surface_area' },
    24 * Math.PI,
  ],
  ['volume of a sphere', solid({ form: 'sphere', radius: 3 }), { measure: 'volume' }, 36 * Math.PI],
  [
    'surface of a sphere',
    solid({ form: 'sphere', radius: 3 }),
    { measure: 'surface_area' },
    36 * Math.PI,
  ],
  [
    'volume of a pyramid',
    solid({ form: 'square_pyramid', base: 6, height: 4 }),
    { measure: 'volume' },
    48,
  ],
  [
    'surface of a pyramid',
    solid({ form: 'square_pyramid', base: 6, height: 4 }),
    { measure: 'surface_area' },
    96,
  ],
  [
    'surface of its net',
    net({ form: 'square_pyramid', base: 6, slant: 5 }),
    { measure: 'surface_area' },
    96,
  ],
  [
    'surface of a tetrahedron net',
    net({ form: 'triangular_pyramid', base: 2 }),
    { measure: 'surface_area' },
    4 * Math.sqrt(3),
  ],
  [
    'surface of an L prism',
    solid({
      form: 'prism',
      section: [
        [0, 0],
        [2, 0],
        [2, 1],
        [1, 1],
        [1, 2],
        [0, 2],
      ],
      length: 5,
    }),
    { measure: 'surface_area' },
    46,
  ],
  [
    'cubes',
    solid({
      form: 'cubes',
      heights: [
        [2, 1],
        [1, 0],
      ],
    }),
    { measure: 'cubes' },
    4,
  ],
  [
    'perimeter of two joined shapes',
    shape(
      { shape: 'rectangle', width: 6, height: 4 },
      { shape: 'semicircle', at: [3, 4], radius: 3 },
    ),
    { measure: 'perimeter' },
    14 + 3 * Math.PI,
  ],
  [
    'area of two joined shapes',
    shape({ shape: 'rectangle', width: 6, height: 4 }, { shape: 'quarter', at: [6, 0], radius: 4 }),
    { measure: 'area' },
    24 + 4 * Math.PI,
  ],
  [
    'a side',
    shape({ shape: 'triangle', given: { base: 3, height: 4, apex: 0 } }),
    { measure: 'length', of: 'BC' },
    5,
  ],
  [
    'outcomes with one total',
    { kind: 'outcomes', across: ['1', '2', '3'], up: ['1', '2', '3'], show: 'sum' },
    { measure: 'outcomes_equal', value: 4 },
    3,
  ],
  [
    'largest integer',
    { kind: 'number_line', axis, ranges: [{ from: null, to: { at: 2, included: false } }] },
    { measure: 'largest_integer' },
    1,
  ],
];

describe('a numeric key', () => {
  it.each(RIGHT)('%s', (_, figure, check, value) => {
    expect(problem(figure, check, numeric(value))).toBeNull();
    expect(problem(figure, check, numeric(value + 1))).toContain('the key says');
  });
  it('is compared with its own rounding', () => {
    const cone = solid({ form: 'cone', radius: 3, height: 4 });
    const key = (answer_key: object) => ({ type: 'numeric', answer_key, options: null }) as Key;
    expect(
      problem(cone, { measure: 'volume' }, key({ value: 37.7, decimal_places: 1 })),
    ).toBeNull();
    expect(problem(cone, { measure: 'volume' }, key({ value: 38, sig_figs: 2 }))).toBeNull();
    expect(
      problem(cone, { measure: 'volume' }, key({ value: 37.6, decimal_places: 1 })),
    ).not.toBeNull();
    expect(problem(cone, { measure: 'volume' }, key({ value: 37.7 }))).not.toBeNull();
  });
});

describe('an exact key', () => {
  const exact = (...accepted: string[]): Key => ({
    type: 'exact',
    answer_key: { accepted },
    options: null,
  });
  const spinner = {
    kind: 'spinner',
    sectors: [{ name: 'A' }, { name: 'B' }, { name: 'B' }, { name: 'C' }],
  } as FigureInput;
  it.each(['1/2', '0.5', '50%', '$\\frac{1}{2}$', '2/4'])('reads %s as a half', (form) => {
    expect(problem(spinner, { measure: 'share_of_sectors', names: ['B'] }, exact(form))).toBeNull();
    expect(
      problem(spinner, { measure: 'share_of_sectors', names: ['A'] }, exact(form)),
    ).not.toBeNull();
  });
});

describe('the right option', () => {
  it('names a translation with its signs, in order', () => {
    const f = grid({
      shapes: [
        P,
        tri('Q', [
          [-2, 3],
          [0, 3],
          [-2, 4],
        ]),
      ],
    });
    const check = { transform: 'translation', of: 'P', to: 'Q', vector: [-3, 2] };
    expect(problem(f, check, mcq('$(-3, 2)$', '$(3, 2)$', '$(2, -3)$', '$(3, -2)$'))).toBeNull();
    expect(problem(f, check, mcq('$(3, -2)$', '$(-3, 2)$'))).toContain('does not say so');
    expect(problem(f, { ...check, vector: [-2, 2] }, mcq('$(-2, 2)$', '$(3, 2)$'))).toContain(
      'does not take P onto Q',
    );
  });
  it('names an enlargement and a reflection', () => {
    const f = grid({
      shapes: [
        P,
        tri('Q', [
          [2, 2],
          [6, 2],
          [2, 4],
        ]),
        tri('R', [
          [1, 1],
          [1, 3],
          [2, 1],
        ]),
      ],
    });
    const big = { transform: 'enlargement', of: 'P', to: 'Q', centre: [0, 0], factor: 2 };
    expect(
      problem(
        f,
        big,
        mcq('Scale factor $2$, centre $(0, 0)$', 'Scale factor $3$, centre $(0, 0)$'),
      ),
    ).toBeNull();
    const mirror = { transform: 'reflection', of: 'P', to: 'R', line: { m: 1, c: 0 } };
    expect(problem(f, mirror, mcq('$y = x$', '$y = -x$', '$x = 0$'))).toBeNull();
  });
  it('names the months of a fall, and the greatest one only', () => {
    const say = (from: string) =>
      problem(
        line,
        { measure: 'greatest_fall', from },
        mcq('January and February', 'February and March'),
      );
    expect(say('Jan')).toBeNull();
    expect(say('Feb')).toContain('not the greatest');
  });
  it('is refused when another option says the same', () => {
    expect(problem(bars, { measure: 'value', at: 'Tue' }, mcq('12', '$12$ cups', '9'))).toContain(
      'option o1 says so too',
    );
  });
});

describe('a length typed in another unit', () => {
  const draw = (text: string) =>
    compileFigure(
      figureSchema.parse({
        kind: 'shape',
        unit: 'cm',
        parts: [{ shape: 'parallelogram', base: 6, height: 4.5, shift: 2 }],
        heights: [{ from: 'D', to: 'AB', text }],
      }),
      repeatable(),
    );
  it('is drawn when it is the same length', () => {
    expect(JSON.stringify(draw('45 mm'))).toContain('45 mm');
    expect(JSON.stringify(draw('0.045 m'))).toContain('0.045 m');
  });
  it('is refused when it is not', () => {
    expect(() => draw('4.5 mm')).toThrow(/own numbers give 4.5 cm/);
    expect(() => draw('450 mm')).toThrow(/own numbers give 4.5 cm/);
  });
});
