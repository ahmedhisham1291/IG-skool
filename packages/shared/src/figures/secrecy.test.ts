// What a phone gets of a figure before the answer: what the picture shows, and never the answer
// (docs/adr/0135, "Security").
import { describe, expect, it } from 'vitest';
import { readDrawnFigure } from './client.ts';
import { angleAt, len } from './geometry.ts';
import { repeatable } from './compile/index.ts';
import { layoutProblems } from './layout.ts';
import { legibleFigure, withStoredFigures } from './pack-fields.ts';
import { type FigureInput, figureSchema } from './schema/index.ts';
import { draw, drawnOf, example, goodPack, RAW, refusal, without } from '../../test/figures.ts';

const keysIn = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.flatMap(keysIn)
    : value && typeof value === 'object'
      ? Object.entries(value).flatMap(([k, v]) => [k, ...keysIn(v)])
      : [];
const stored = (ref: string) => {
  const [q] = withStoredFigures(goodPack([example(ref)]), repeatable()).questions ?? [];
  if (!q?.figure) throw new Error(ref);
  return q;
};

describe('the drawn form', () => {
  it.each(RAW.map((q) => [q.ref]))(
    "%s keeps the author's form and every checking field apart",
    (ref) => {
      const q = stored(ref);
      const keys = keysIn(q.figure);
      for (const k of [
        'figure_check',
        'figure_reads_answer',
        'solution_figure',
        'measure',
        'scale',
        'given',
        'value',
        'share',
        'rule',
        'bearing',
        'distance',
        'm',
        'c',
        'a',
      ])
        expect(keys).not.toContain(k);
      expect(q.figure_source).toMatchObject({ figure: example(ref).figure });
      expect(Object.keys(q)).not.toContain('figure_check');
    },
  );

  it('leaves out what is worked out of the picture', () => {
    // How many cubes: neither the towers nor a cube nobody can see.
    const hidden = drawnOf(
      {
        kind: 'solid',
        solid: {
          form: 'cubes',
          heights: [
            [1, 1],
            [1, 3],
          ],
        },
      },
      'solid',
    );
    const open = drawnOf(
      {
        kind: 'solid',
        solid: {
          form: 'cubes',
          heights: [
            [0, 1],
            [1, 3],
          ],
        },
      },
      'solid',
    );
    expect(hidden.solid).toEqual(open.solid);
    expect(
      keysIn(
        draw({
          kind: 'views',
          heights: [
            [2, 1],
            [1, 1],
          ],
          show: ['plan'],
        }),
      ),
    ).not.toContain('heights');
    // Which view it is, when that is the question.
    const views = drawnOf(
      {
        kind: 'views',
        heights: [
          [2, 1],
          [1, 1],
        ],
        show: ['front'],
        names: false,
      },
      'views',
    );
    expect(views.views).toEqual([{ rows: ['#.', '##'] }]);
    // The rule of a mapping, the equation of a line and of a curve.
    const mapping = drawnOf(
      {
        kind: 'machine',
        machine: { form: 'mapping', from: 0, to: 10, m: 2, c: 1, arrows: [0, 4] },
      },
      'machine',
    );
    expect(mapping.machine).toEqual({
      form: 'mapping',
      from: 0,
      to: 10,
      arrows: [
        [0, 1],
        [4, 9],
      ],
    });
    const axis = { min: -4, max: 4, step: 1 };
    const grid = drawnOf(
      { kind: 'grid', x: axis, y: axis, lines: [{ m: 2, c: 1 }], curves: [{ a: 1, b: 0, c: -3 }] },
      'grid',
    );
    expect(grid.lines).toEqual([{ from: [-2.5, -4], to: [1.5, 4], style: 'line' }]);
    expect(Object.keys(grid.curves[0] ?? {})).toEqual(['points']);
    // The rule of a number pyramid, and the name of a shape.
    expect(draw(example('bricks-integers').figure as FigureInput)).not.toHaveProperty(
      'figure.rule',
    );
    expect(
      JSON.stringify(draw({ kind: 'shape', parts: [{ shape: 'kite', width: 4, up: 2, down: 5 }] })),
    ).not.toContain('kite');
  });

  it('gives measures as proportions, not as numbers', () => {
    const solid = drawnOf(
      {
        kind: 'solid',
        unit: 'cm',
        solid: { form: 'cuboid', width: 7, height: 3.5, depth: 14 },
        show: { width: true },
      },
      'solid',
    );
    expect(solid.solid).toEqual({ form: 'cuboid', width: 500, height: 250, depth: 1000 });
    expect(solid.show).toEqual({ width: '7 cm' });
    const strips = drawnOf(
      { kind: 'strips', strips: [{ parts: [{ share: 24 }, { share: 40, text: 'x' }] }] },
      'strips',
    );
    expect(strips.strips[0]?.parts.map((p) => p.width)).toEqual([375, 625]);
  });
});

describe('"Not drawn to scale" is really out of scale', () => {
  const triangle = {
    shape: 'triangle',
    given: { base: 8, left_angle: 90, right_angle: 35 },
  } as const;
  const shapeAt = (figure: object) =>
    drawnOf({ kind: 'shape', scale: 'sketch', ...figure } as FigureInput, 'shape').at;
  type At = ReturnType<typeof shapeAt>;
  const p = (at: At, n: string) => at[n] ?? ([0, 0] as const);
  const angle = (at: At, n: string) =>
    angleAt(p(at, n[0] ?? ''), p(at, n[1] ?? ''), p(at, n[2] ?? ''));
  const side = (at: At, n: string) => len(p(at, n[0] ?? ''), p(at, n[1] ?? ''));

  it.each([0, 20, 143])(
    'a triangle turned by %i° moves its angles and keeps its right angle',
    (turn) => {
      const at = shapeAt({
        parts: [{ ...triangle, turn }],
        angles: [{ at: 'BAC', right: true }, { at: 'CBA' }, { at: 'ACB', text: 'x' }],
      });
      expect(angle(at, 'BAC')).toBeCloseTo(90, 0);
      expect(Math.abs(angle(at, 'ACB') - 55)).toBeGreaterThan(5);
      expect(Math.abs(angle(at, 'CBA') - 35)).toBeGreaterThan(5);
    },
  );

  it('keeps equal sides equal and parallel sides parallel', () => {
    const q = example('shape-exterior').figure as FigureInput;
    const { at } = drawnOf(q, 'shape');
    expect(side(at, 'AC')).toBeCloseTo(side(at, 'BC'), 0);
    expect(Math.abs(angle(at, 'DBC') - 110)).toBeGreaterThan(5);
    expect(angle(at, 'ABD')).toBeCloseTo(180, 0);
    const slope = (a: At, n: string) =>
      (p(a, n[1] ?? '')[1] - p(a, n[0] ?? '')[1]) / (p(a, n[1] ?? '')[0] - p(a, n[0] ?? '')[0]);
    const par = shapeAt({
      parts: [{ shape: 'parallelogram', base: 9, height: 4, shift: 2, turn: 12 }],
      angles: [{ at: 'DAB' }, { at: 'ABC', text: 'y' }],
      parallel: [['AB', 'DC']],
    });
    expect(slope(par, 'AB')).toBeCloseTo(slope(par, 'DC'), 2);
    expect(Math.abs(angle(par, 'ABC') - (180 - 63.4))).toBeGreaterThan(5);
  });

  it('changes an unknown length against every given one, beside it or across', () => {
    const top = shapeAt({
      parts: [{ shape: 'trapezium', base: 12, top: 6, height: 5, shift: 2 }],
      lengths: [{ of: 'AB' }, { of: 'CD', text: 'x' }],
      heights: [{ from: 'D', to: 'AB' }],
    });
    expect(Math.abs(Math.log(side(top, 'CD') / side(top, 'AB') / 0.5))).toBeGreaterThan(0.07);
    const step = [
      [0, 0],
      [10, 0],
      [10, 4],
      [4, 4],
      [4, 9],
      [0, 9],
    ];
    const l = shapeAt({
      parts: [{ shape: 'polygon', points: step }],
      lengths: [{ of: 'AB' }, { of: 'CD', text: 'x' }, { of: 'EF' }],
    });
    for (const [n, real] of [
      ['AB', 10],
      ['EF', 4],
    ] as const)
      expect(Math.abs(Math.log(side(l, 'CD') / side(l, n) / (6 / real)))).toBeGreaterThan(0.07);
    expect(angle(l, 'BCD')).toBeCloseTo(90, 1);
  });

  it('moves angles in a pie, at a point and between lines, and keeps right angles', () => {
    const pie = drawnOf(example('pie-missing-angle').figure as FigureInput, 'pie').sectors;
    expect(pie.map((s) => s.text)).toEqual(['160°', 'x', '90°']);
    expect(Math.abs((pie[1]?.sweep ?? 110) - 110)).toBeGreaterThan(5);
    expect(pie[2]?.sweep).toBe(90);
    const { figure } = drawnOf(example('lines-point').figure as FigureInput, 'lines');
    if (figure.form !== 'point') throw new Error('form');
    expect(figure.angles.reduce((t, a) => t + a.size, 0)).toBeCloseTo(360);
    expect(figure.angles[0]?.size).toBe(90);
    expect(Math.abs((figure.angles[2]?.size ?? 125) - 125)).toBeGreaterThan(5);
    for (let a = 26; a < 155; a++) {
      if (a === 90) continue;
      const f = drawnOf(
        {
          kind: 'lines',
          scale: 'sketch',
          figure: { form: 'cross', angle: a, labels: [{ spot: 'above_left', text: 'x' }] },
        },
        'lines',
      );
      if (f.figure.form !== 'cross') throw new Error('form');
      expect(Math.abs(f.figure.angle - a)).toBeGreaterThan(5);
      expect(f.figure.angle > 90).toBe(a > 90);
    }
  });

  it('turns a bearing, and changes the unknown measure of a solid and of a net', () => {
    const b = drawnOf(
      {
        kind: 'bearings',
        scale: 'sketch',
        start: 'A',
        legs: [{ from: 'A', to: 'B', bearing: 118, distance: 6 }],
        north: ['A'],
        angles: [{ at: 'A', to: 'B', text: 'x' }],
      },
      'bearings',
    );
    const [p1, q1] = b.places.map((x) => x.at);
    const seen =
      90 -
      (Math.atan2((q1?.[1] ?? 0) - (p1?.[1] ?? 0), (q1?.[0] ?? 0) - (p1?.[0] ?? 0)) * 180) /
        Math.PI;
    expect(Math.abs(seen - 118)).toBeGreaterThan(5);
    const s = drawnOf(
      {
        kind: 'solid',
        scale: 'sketch',
        unit: 'cm',
        solid: { form: 'cylinder', radius: 4, height: 10 },
        show: { radius: true, height: 'h' },
      },
      'solid',
    ).solid;
    if (s.form !== 'cylinder') throw new Error('form');
    expect(Math.abs(Math.log(s.height / s.radius / 2.5))).toBeGreaterThan(0.07);
    const n = drawnOf(example('net-cylinder-length').figure as FigureInput, 'net').net;
    if (n.form !== 'cylinder') throw new Error('form');
    expect(Math.abs(Math.log(n.across / n.radius / (2 * Math.PI)))).toBeGreaterThan(0.07);
  });
});

describe('a sketch cannot be undone', () => {
  const DRAWS = 300;
  const LEAST = 10;
  const wedge = (true_: number) =>
    ({
      kind: 'pie',
      scale: 'sketch',
      sectors: [
        { name: 'A', value: 360 - 90 - true_, show: 'angle' },
        { name: 'B', value: true_, text: 'x' },
        { name: 'C', value: 90 },
      ],
    }) as FigureInput;
  const point = (true_: number) =>
    ({
      kind: 'lines',
      scale: 'sketch',
      figure: {
        form: 'point',
        angles: [{ size: 80 }, { size: true_, text: 'x' }, { size: 280 - true_ }],
      },
    }) as FigureInput;
  const cross = (true_: number) =>
    ({
      kind: 'lines',
      scale: 'sketch',
      figure: { form: 'cross', angle: true_, labels: [{ spot: 'above_right', text: 'x' }] },
    }) as FigureInput;
  const leg = (true_: number) =>
    ({
      kind: 'bearings',
      scale: 'sketch',
      start: 'A',
      legs: [{ from: 'A', to: 'B', bearing: true_, distance: 6 }],
      north: ['A'],
      angles: [{ at: 'A', to: 'B', text: 'x' }],
    }) as FigureInput;
  const triangle = (true_: number) =>
    ({
      kind: 'shape',
      scale: 'sketch',
      parts: [{ shape: 'triangle', given: { base: 8, left_angle: true_, right_angle: 90 } }],
      angles: [
        { at: 'BAC', text: 'x' },
        { at: 'ABC', right: true },
      ],
    }) as FigureInput;
  const size = (f: ReturnType<typeof draw>): number => {
    if ('panels' in f) throw new Error('panels');
    const g = f.figure;
    if (g.kind === 'pie') return g.sectors[1]?.sweep ?? 0;
    if (g.kind === 'lines')
      return g.figure.form === 'point' ? (g.figure.angles[1]?.size ?? 0) : g.figure.angle;
    if (g.kind === 'bearings') {
      const [a, b] = g.places.map((x) => x.at);
      const turn =
        (Math.atan2((b?.[1] ?? 0) - (a?.[1] ?? 0), (b?.[0] ?? 0) - (a?.[0] ?? 0)) * 180) / Math.PI;
      return (450 - turn) % 360;
    }
    if (g.kind === 'shape') return angleAt(g.at.B ?? [0, 0], g.at.A ?? [0, 0], g.at.C ?? [0, 0]);
    throw new Error(g.kind);
  };
  const KINDS: [string, (a: number) => FigureInput, number[]][] = [
    ['a pie', wedge, [50, 120, 140]],
    ['angles at a point', point, [50, 125, 140]],
    ['crossing lines', cross, [54, 62, 125]],
    ['a bearing', leg, [50, 120, 225]],
    ['a triangle', triangle, [40, 45, 52]],
  ];
  const offs = (make: (a: number) => FigureInput, a: number) =>
    Array.from({ length: DRAWS }, (_, seed) => size(draw(make(a), seed + 1)) - a);

  it.each(KINDS)(
    '%s: always off by the least move, both ways, by many amounts',
    (_, make, angles) => {
      for (const a of angles) {
        const by = offs(make, a);
        expect(Math.min(...by.map(Math.abs))).toBeGreaterThanOrEqual(LEAST - 0.2);
        // Up and down, each often: neither can be guessed.
        for (const side of [by.filter((v) => v > 0), by.filter((v) => v < 0)])
          expect(side.length).toBeGreaterThan(DRAWS / 10);
        expect(Math.max(...by) - Math.min(...by)).toBeGreaterThan(24);
        // The commonest offset, to a degree, is still rare: no constant gives the answer back.
        const often = new Map<number, number>();
        for (const v of by) often.set(Math.round(v), (often.get(Math.round(v)) ?? 0) + 1);
        expect(Math.max(...often.values())).toBeLessThan(DRAWS / 5);
      }
    },
  );

  it('draws one picture from truths far apart, so that a picture does not tell the truth', () => {
    for (const [, make, [a = 0]] of KINDS) {
      const from = (t: number) => offs(make, t).map((v) => t + v);
      const [here, there] = [from(a), from(a + 14)];
      const common = here.filter((x) => there.some((y) => Math.abs(x - y) < 0.5));
      expect(common.length).toBeGreaterThan(DRAWS / 20);
    }
  });

  it('stretches an unknown length by many factors, longer and shorter', () => {
    const f = {
      kind: 'solid',
      scale: 'sketch',
      solid: { form: 'cylinder', radius: 4, height: 10 },
      show: { radius: true, height: 'h' },
    } as FigureInput;
    const factors = Array.from({ length: DRAWS }, (_, seed) => {
      const { solid } = drawnOf(f, 'solid', seed + 1);
      return solid.form === 'cylinder' ? solid.height / solid.radius / 2.5 : 1;
    });
    expect(Math.min(...factors.map((k) => Math.abs(Math.log(k))))).toBeGreaterThan(0.14);
    expect(factors.filter((k) => k > 1).length).toBeGreaterThan(DRAWS / 10);
    expect(factors.filter((k) => k < 1).length).toBeGreaterThan(DRAWS / 10);
    expect(new Set(factors.map((k) => k.toFixed(2))).size).toBeGreaterThan(40);
  });

  it('is drawn whatever the chance, or refused whatever the chance', () => {
    const fixed = {
      kind: 'shape',
      scale: 'sketch',
      parts: [{ shape: 'regular', sides: 3, side: 5 }],
      angles: [{ at: 'BAC', text: 'x' }],
      equal: [['AB', 'BC', 'CA']],
    } as FigureInput;
    for (let seed = 1; seed <= 60; seed++) {
      expect(() => draw(fixed, seed)).toThrow('cannot be drawn out of scale');
      for (const q of RAW) expect(() => draw(q.figure as FigureInput, seed)).not.toThrow();
    }
  });

  // Chance changes only the sketches: a drawing that comes out the same again is measured once.
  it.each(RAW.map((q) => [q.ref, q.figure as FigureInput] as const))(
    '%s is stored so that every text can be read, at 40 throws of chance',
    (_ref, input) => {
      const measured = new Set<string>();
      for (let seed = 1; seed <= 40; seed++) {
        const drawn = legibleFigure(figureSchema.parse(input), repeatable(seed));
        const form = JSON.stringify(drawn);
        if (measured.has(form)) continue;
        measured.add(form);
        expect(layoutProblems(drawn), `seed ${seed}`).toEqual([]);
      }
    },
  );
});

describe('a pack is refused when its figure gives the answer away', () => {
  it('a letter on a figure drawn to scale', () => {
    const q = example('shape-exterior');
    expect(refusal({ ...q, figure: { ...(q.figure as object), scale: 'true' } })).toContain(
      'use "scale": "sketch"',
    );
    const s: Record<string, unknown> = {
      ...example('solid-prism-volume'),
      figure_check: { by_eye: 'a letter on it' },
    };
    expect(refusal({ ...s, figure: { ...(s.figure as object), show: { length: 'x' } } })).toContain(
      'use "scale": "sketch"',
    );
  });

  it('a measure asked for without a letter, or a bearing drawn true', () => {
    const cuboid = {
      kind: 'solid',
      solid: { form: 'cuboid', width: 5, height: 3, depth: 4 },
      show: { width: true, height: true },
    };
    const q = { ...example('solid-prism-volume'), answer_key: { value: 4 }, figure: cuboid };
    expect(refusal({ ...q, figure_check: { measure: 'length', of: 'depth' } })).toContain(
      'has no letter on the figure',
    );
    const back = example('bearing-back');
    const drawnTrue = { ...(back.figure as object), scale: 'true' };
    expect(refusal({ ...back, figure: drawnTrue })).toContain('bearing asked for can be measured');
  });

  it('a sketch that its own marks keep true', () => {
    const figure = {
      kind: 'shape',
      scale: 'sketch',
      parts: [{ shape: 'regular', sides: 3, side: 5 }],
      angles: [{ at: 'BAC', text: 'x' }],
      equal: [['AB', 'BC', 'CA']],
    };
    expect(
      refusal({
        ...example('shape-exterior'),
        figure,
        figure_check: { measure: 'angle', of: 'x' },
      }),
    ).toContain('cannot be drawn out of scale');
  });

  it('the key among its numbers, drawn or not, unless reading it is the task', () => {
    const read = example('nl-read');
    const silent = without('nl-read', 'figure_reads_answer');
    expect(refusal(read)).toBe('');
    expect(refusal(silent)).toContain('The answer 3.6 stands in the figure');
    // A sector of 144° without its label is still sent.
    const pie = example('pie-number');
    const sectors = [
      { name: 'Bus', value: 144 },
      { name: 'Car', value: 126 },
      { name: 'Walk', value: 90 },
    ];
    const asked = {
      ...pie,
      figure: { kind: 'pie', sectors },
      answer_key: { value: 144 },
      figure_check: { measure: 'sector_angle', of: 'Bus' },
    };
    expect(refusal(asked)).toContain('The answer 144 stands in the figure');
    expect(refusal(asked)).toContain('has no letter on the figure');
    expect(refusal({ ...example('scatter-outlier'), figure_reads_answer: undefined })).toContain(
      'The answer 8',
    );
  });

  it('the right option among its numbers too', () => {
    const pyramid = (top: string | null) => ({
      ref: 'top',
      type: 'mcq',
      stem_md: 'What number goes on top?',
      options: [
        { id: 'a', text_md: '$7$' },
        { id: 'b', text_md: '$9$' },
      ],
      answer_key: { correct: 'a' },
      figure: { kind: 'bricks', rule: 'add', rows: [[top], ['2', '5']] },
      figure_check: { measure: 'brick', row: 0, column: 0 },
    });
    expect(refusal(pyramid(null))).toBe('');
    expect(refusal(pyramid('7'))).toContain('The answer 7 stands in the figure');
    expect(refusal({ ...pyramid('7'), figure_reads_answer: true })).toBe('');
    // A name with a number in it is not an answer in numbers.
    expect(refusal(example('stem-back-to-back'))).toBe('');
  });

  it('a typed number that the figure contradicts', () => {
    const q = example('shape-trapezium');
    const figure = { ...(q.figure as object), lengths: [{ of: 'AB', text: '13 cm' }] };
    expect(refusal({ ...q, figure })).toContain(
      'says "13 cm", but the figure\'s own numbers give 12 cm',
    );
  });

  it('anything the schema does not know, markup, points off the picture, and more than 8 KB', () => {
    const q = example('grid-midpoint');
    const f = q.figure as { points: object[] };
    const point = (more: object) => ({ ...q, figure: { ...f, points: [{ at: [1, 1], ...more }] } });
    expect(refusal(point({ hint: 'the midpoint' }))).not.toBe('');
    expect(refusal({ ...q, figure: { ...f, answer: '(1, 1)' } })).not.toBe('');
    expect(refusal(point({ name: '<b>M</b>' }))).not.toBe('');
    expect(refusal(point({ name: '$M$' }))).not.toBe('');
    expect(refusal({ ...q, figure: { ...f, points: [{ at: [40, 1] }] } })).toContain('on the axes');
    const huge = {
      kind: 'table',
      rows: Array.from({ length: 400 }, () => ['0123456789', '0123456789']),
    };
    expect(refusal({ ...q, figure: huge })).toContain('at most 8 KB');
    const panels = Array.from({ length: 4 }, (_, i) => ({
      label: `${i}`,
      figure: {
        kind: 'table',
        rows: Array.from({ length: 10 }, () =>
          Array.from({ length: 10 }, () => '0123456789012345678901234'),
        ),
      },
    }));
    expect(refusal({ ...q, figure: { panels } })).toContain('at most 8 KB');
  });

  it('figure fields without a figure', () => {
    const q = without('grid-midpoint', 'figure', 'solution_figure');
    expect(refusal(q)).toContain('There is no figure to check');
  });
});

describe('readDrawnFigure', () => {
  it('lets only a drawn form out', () => {
    for (const q of RAW) {
      expect(readDrawnFigure(q.figure)).toBeNull();
      expect(readDrawnFigure(draw(q.figure as FigureInput))).not.toBeNull();
    }
    const f = draw(example('pie-number').figure as FigureInput);
    expect(readDrawnFigure({ ...f, figure_check: { measure: 'total' } })).toBeNull();
    expect(
      readDrawnFigure({ v: 1, figure: { ...(f as { figure: object }).figure, answer: 32 } }),
    ).toBeNull();
    for (const bad of [null, undefined, 'x', 3, [], {}]) expect(readDrawnFigure(bad)).toBeNull();
  });
});
