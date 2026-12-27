// The 72 worked examples of the decision (docs/question-figures/examples.json) go through all that a
// pack goes through: the schema, the drawn form, the key worked out again, and the overlap check.
import { describe, expect, it } from 'vitest';
import { checkPackKeys } from '../lesson-pack/key-check.ts';
import { repeatable } from './compile/index.ts';
import { withStoredFigures } from './pack-fields.ts';
import { drawnFigureSchema } from './schema/drawn.ts';
import { FIGURE_MAX_BYTES, singleFigureSchema } from './schema/index.ts';
import { example, goodPack, question, RAW, refusal, without } from '../../test/figures.ts';

describe('the worked examples', () => {
  it('cover every kind of figure', () => {
    const kinds = new Set(
      JSON.stringify(RAW)
        .match(/"kind":"[a-z_]+"/g)
        ?.map((k) => k.slice(8, -1)),
    );
    const known = singleFigureSchema.options.map((o) => o.shape.kind.value);
    expect(known).toHaveLength(24);
    for (const k of known) expect(kinds).toContain(k);
    expect(RAW).toHaveLength(72);
  });

  it.each(RAW.map((q) => [q.ref]))('%s is a valid question whose key and picture hold', (ref) => {
    expect(checkPackKeys(goodPack([example(ref)]))).toEqual([]);
  });

  it('are stored as drawn forms of at most 8 KB, which their own schema reads back unchanged', () => {
    const { questions = [] } = withStoredFigures(goodPack(RAW), repeatable());
    for (const q of questions) {
      for (const f of [q.figure, q.solution_figure]) {
        if (!f) continue;
        expect(drawnFigureSchema.parse(JSON.parse(JSON.stringify(f)))).toEqual(f);
        expect(JSON.stringify(f).length).toBeLessThan(FIGURE_MAX_BYTES);
      }
    }
  });
});

describe('figure_check', () => {
  // Another key, or another option, and every check that a machine can judge says so.
  const judged = RAW.filter(
    (q) =>
      !('by_eye' in (q.figure_check as object)) &&
      !('axis_from_zero' in (q.figure_check as object)),
  );
  it.each(judged.map((q) => [q.ref]))('%s refuses a wrong key', (ref) => {
    const q = question(ref);
    if (q.type === 'mcq')
      q.answer_key = { correct: q.options.find((o) => o.id !== q.answer_key.correct)?.id ?? '' };
    else if (q.type === 'numeric')
      q.answer_key = { ...q.answer_key, value: q.answer_key.value + 10 };
    else q.answer_key = { ...q.answer_key, accepted: ['(7, 9)', '41/43'] };
    const pack = goodPack([example(ref)]);
    const problems = checkPackKeys({ ...pack, questions: [q] } as typeof pack);
    expect(problems.join('\n')).toContain('figure_check');
  });

  it('refuses a check that is not true of the figure', () => {
    const say = (ref: string, figure_check: unknown) =>
      checkPackKeys(goodPack([{ ...example(ref), figure_check }])).join('\n');
    expect(say('bars-misleading', { axis_from_zero: true })).toContain('starts at 90');
    expect(
      say('grid-reflection', { transform: 'reflection', of: 'P', to: 'Q', line: { x: 4 } }),
    ).toContain('does not take P onto Q');
    expect(say('net-which-cube', { folds_to_cube: 'B' })).toContain('nets that fold are C');
    expect(say('lines-corresponding', { pair: 'alternate', of: ['b', 'f'] })).toContain(
      'are not alternate',
    );
    expect(say('bars-discrete', { measure: 'area' })).toContain('for shape');
    expect(say('views-count', { measure: 'cubes_only_one_answer' })).toBe('');
  });

  it('finds that another shape has the same views', () => {
    const q = example('views-count');
    const figure = {
      kind: 'views',
      heights: [
        [2, 2],
        [2, 2],
      ],
      show: ['plan', 'front', 'side'],
    };
    const problems = checkPackKeys(goodPack([{ ...q, figure, answer_key: { value: 8 } }]));
    expect(problems.join('\n')).toContain('another shape has the same views');
  });

  it('is asked for, so that no figure is left unchecked in silence', () => {
    const q = without('bars-discrete', 'figure_check');
    expect(refusal(q)).toContain('questions[0].figure_check');
    expect(refusal({ ...example('bars-discrete'), figure_check: { by_eye: '' } })).not.toBe('');
    expect(refusal({ ...example('bars-discrete'), figure_check: { measure: 'nothing' } })).not.toBe(
      '',
    );
  });

  it('tells a turn one way from the same turn the other way', () => {
    const shape = (name: string, points: number[][], style?: string) => ({
      name,
      points,
      ...(style ? { style } : {}),
    });
    const axis = { min: -5, max: 5, step: 1 };
    const q = {
      ref: 'turn',
      type: 'mcq',
      stem_md: 'Describe the rotation.',
      solution_md: '',
      answer_key: { correct: 'a' },
      options: [
        '90° anticlockwise about $(0, 0)$',
        '90° clockwise about $(0, 0)$',
        '180° about $(0, 0)$',
      ].map((text_md, i) => ({ id: 'abc'[i], text_md })),
      figure: {
        kind: 'grid',
        x: axis,
        y: axis,
        shapes: [
          shape('P', [
            [1, 1],
            [4, 1],
            [1, 3],
          ]),
          shape(
            'Q',
            [
              [-1, 1],
              [-1, 4],
              [-3, 1],
            ],
            'image',
          ),
        ],
      },
      figure_check: { transform: 'rotation', of: 'P', to: 'Q', centre: [0, 0], angle: 90 },
    };
    expect(checkPackKeys(goodPack([q]))).toEqual([]);
    const wrong = checkPackKeys(goodPack([{ ...q, answer_key: { correct: 'b' } }]));
    expect(wrong.join('\n')).toContain('the right option does not say so');
  });
});
