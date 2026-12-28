import { describe, expect, it } from 'vitest';

import { checkPackKeys, keyedNumberText } from './key-check.ts';
import { lessonPackSchema, type LessonPackInput, type LessonSkill } from './pack.ts';

function pack(questions: LessonPackInput['questions']) {
  return lessonPackSchema.parse({
    format: 'ig-skool/lesson-pack',
    version: 1,
    lesson: { title: 'Test lesson', skill: [] },
    questions,
  });
}

const mcq = {
  ref: 'pick',
  type: 'mcq' as const,
  stem_md: 'Pick one.',
  options: [
    { id: 'a', text_md: '$12$' },
    { id: 'b', text_md: '$-12$' },
  ],
  answer_key: { correct: 'b' },
};

describe('keyedNumberText', () => {
  it('writes the value at the precision of the key', () => {
    expect(keyedNumberText({ value: 0.4, decimal_places: 2 })).toBe('0.40');
    expect(keyedNumberText({ value: 63.6172512, sig_figs: 3 })).toBe('63.6');
    expect(keyedNumberText({ value: 1234, sig_figs: 2 })).toBe('1200');
    expect(keyedNumberText({ value: -8 })).toBe('-8');
  });
  it('writes a bearing with three figures (W134)', () => {
    expect(keyedNumberText({ value: 45, kind: 'bearing' })).toBe('045');
    expect(keyedNumberText({ value: 7.5, kind: 'bearing', decimal_places: 1 })).toBe('007.5');
    expect(keyedNumberText({ value: 225, kind: 'bearing' })).toBe('225');
  });
});

describe('checkPackKeys', () => {
  it('passes good keys', () => {
    const good = pack([
      mcq,
      {
        ref: 'num',
        type: 'numeric',
        stem_md: 'Work out.',
        answer_key: { value: -8, units: ['cm'] },
      },
      {
        ref: 'exact',
        type: 'exact',
        stem_md: 'Divide.',
        answer_key: { accepted: ['-3/4'], form: 'fraction' },
      },
    ]);
    expect(checkPackKeys(good)).toEqual([]);
  });

  it('finds a tolerance so wide that a sign error is marked right', () => {
    const wide = pack([
      {
        ref: 'wide',
        type: 'numeric',
        stem_md: 'Work out.',
        answer_key: { value: 12, tolerance: { abs: 30 } },
      },
    ]);
    expect(checkPackKeys(wide)).toContain('wide: "-12" is wrong but marked right');
  });

  it('finds a right answer that the accepted forms miss', () => {
    const narrow = pack([
      {
        ref: 'pf',
        type: 'exact',
        stem_md: 'Write 60 in prime factors.',
        answer_key: { accepted: ['2^2*3*5'], form: 'power' },
      },
    ]);
    expect(
      checkPackKeys(narrow, { pf: { right: ['60 = 2^2 × 3 × 5'], wrong: ['2×2×3×5'] } }),
    ).toEqual(['pf: "60 = 2^2 × 3 × 5" is right but marked wrong']);
  });

  it('asks for the form a question names in words (docs/adr/0145)', () => {
    const asked = (stem_md: string, answer_key: object) =>
      checkPackKeys(pack([{ ref: 'q', type: 'exact', stem_md, answer_key }]));
    const problem = (form: string) => [
      `q: the question asks for a form: add "form": "${form}" to its answer_key`,
    ];
    const inPi = 'Find its area in terms of $\\pi$.';
    expect(asked(inPi, { accepted: ['25pi'] })).toEqual(problem('in_terms_of_pi'));
    expect(asked(inPi, { accepted: ['25pi'], form: 'in_terms_of_pi' })).toEqual([]);
    expect(asked('Simplify $3x + 2x$.', { accepted: ['5x'] })).toEqual(problem('simplest'));
    expect(asked('Write the formula for the area.', { accepted: ['lw'] })).toEqual(
      problem('formula'),
    );
    expect(asked('Solve $2x = 8$.', { accepted: ['4', 'x = 4'] })).toEqual([]);
  });

  it('asks a lesson that teaches the arithmetic for the final number (docs/adr/0147)', () => {
    const lesson = (skill: LessonSkill[], questions: Parameters<typeof pack>[0]) => {
      const made = pack(questions);
      return checkPackKeys({ ...made, lesson: { ...made.lesson, skill } });
    };
    const numeric = (answer_key: object, stem_md = 'How much is left?') =>
      [{ ref: 'q', type: 'numeric', stem_md, answer_key }] as Parameters<typeof pack>[0];
    const exact = (answer_key: object) =>
      [{ ref: 'q', type: 'exact', stem_md: 'Solve.', answer_key }] as Parameters<typeof pack>[0];
    const asksNumber = [expect.stringContaining('add "form": "number"')];
    expect(lesson(['arithmetic'], numeric({ value: 4 }))).toEqual(asksNumber);
    expect(lesson(['arithmetic'], exact({ accepted: ['4', 'x = 4'] }))).toEqual(asksNumber);
    for (const accepted of [['21, 14, 49'], ['±13', '13 and -13'], ['6, -7', 'x = 6 or x = -7']])
      expect(lesson(['arithmetic'], exact({ accepted })), accepted[0]).toEqual(asksNumber);
    for (const form of ['number', 'fraction'])
      expect(lesson(['arithmetic'], numeric({ value: 4, form }))).toEqual([]);
    // A solved inequality is a number too; one that is still to be solved is not.
    for (const accepted of [
      ['x > -4', '-4<x', 'x>(-4)'],
      ['-2<x\\le4', '4 => x > -2'],
      ['x < 1.5'],
    ])
      expect(lesson(['arithmetic'], exact({ accepted })), accepted[0]).toEqual(asksNumber);
    for (const accepted of [['2x = 16'], ['2x > 16'], ['x < y'], ['x + 1 < 4']])
      expect(lesson(['arithmetic'], exact({ accepted })), accepted[0]).toEqual([]);
    expect(checkPackKeys(pack(numeric({ value: 4 })))).toEqual([]);

    const mixed = 'Give your answer as a mixed number.';
    const key = { value: 17.5, allow_fraction: true, form: 'fraction' };
    expect(lesson(['number_form'], numeric(key, mixed))).toEqual([
      expect.stringContaining('add "written_as"'),
    ]);
    expect(lesson(['number_form'], numeric(key, 'Write it in its simplest form.'))).toEqual([
      expect.stringContaining('add "written_as"'),
    ]);
    const written = { ...key, written_as: ['mixed_number'] };
    expect(lesson(['number_form'], numeric(written, mixed))).toEqual([]);
  });

  it('asks every pack with typed questions to say what it teaches', () => {
    const typed = pack([
      { ref: 'q', type: 'numeric', stem_md: 'Work out.', answer_key: { value: 4 } },
    ]);
    const { skill, ...lesson } = typed.lesson;
    expect(skill).toEqual([]);
    expect(checkPackKeys({ ...typed, lesson })).toEqual([
      expect.stringContaining('lesson.skill: say what the lesson teaches'),
    ]);
    expect(checkPackKeys({ ...pack([mcq]), lesson })).toEqual([]);
  });

  it('asks for the unit a question names, and for strict units where they are taught', () => {
    const lesson = (skill: LessonSkill[], stem_md: string, answer_key: object) => {
      const made = pack([{ ref: 'q', type: 'numeric', stem_md, answer_key }] as Parameters<
        typeof pack
      >[0]);
      return checkPackKeys({ ...made, lesson: { ...made.lesson, skill } });
    };
    const key = { value: 4, units: ['cm', 'centimetres'] };
    const named = [expect.stringContaining('add "unit_asked": true')];
    for (const stem of [
      'How long is it, in cm?',
      'Give it in centimetres.',
      'How many centimetres?',
    ])
      expect(lesson([], stem, key), stem).toEqual(named);
    expect(lesson([], 'How long is it?', key)).toEqual([]);
    expect(lesson([], 'How long is it, in cm?', { ...key, unit_asked: true })).toEqual([]);
    expect(lesson([], 'How many eggs?', { value: 4, units: ['eggs'] })).toEqual([]);
    expect(lesson(['units'], 'How long is it?', key)).toEqual([
      expect.stringContaining('"units_strict": true'),
    ]);
    expect(lesson(['units'], 'How long is it?', { ...key, unit_asked: true })).toHaveLength(1);
    const loose = { ...key, unit_asked: true, units_strict: false };
    expect(lesson(['units'], 'How long is it?', loose)).toEqual([]);
    expect(
      lesson(['units'], 'How long is it?', { ...key, unit_asked: true, units_strict: true }),
    ).toEqual([]);
  });

  it('finds two options with the same text', () => {
    const twice = pack([{ ...mcq, options: [...mcq.options, { id: 'c', text_md: '$-12$ ' }] }]);
    expect(checkPackKeys(twice)).toEqual(['pick: options b and c say the same']);
  });

  it('runs the reviewer checks and refuses unknown refs', () => {
    const product = pack([
      {
        ref: 'pair',
        type: 'exact',
        stem_md: 'Find the pair.',
        answer_key: { accepted: ['-4 and 3'] },
      },
    ]);
    // Words are read as letters, so "-3 and 4" has the same normal form as "-4 and 3".
    expect(checkPackKeys(product, { pair: { right: [], wrong: ['-3 and 4'] } })).toEqual([
      'pair: "-3 and 4" is wrong but marked right',
    ]);
    expect(checkPackKeys(product, { gone: { right: ['1'], wrong: [] } })).toEqual([
      'gone: answer checks name a question that is not in the pack',
    ]);
  });

  it('checks every mcq option', () => {
    expect(checkPackKeys(pack([mcq]), { pick: { right: ['a'], wrong: [] } })).toEqual([
      'pick: "a" is right but marked wrong',
    ]);
  });
});
