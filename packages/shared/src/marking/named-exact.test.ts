// A name and `=`, a label before a point and `x = …, y = …` in exact answers (docs/adr/0139).
import { describe, expect, it } from 'vitest';
import { mark } from './mark.ts';

const exact = { type: 'exact', marks: 1 } as const;
const run = (key: object, text: string) => mark(exact, key, { text });
const feedback = (key: object, text: string) => run(key, text).feedback;

describe('a name and = before an exact answer', () => {
  // The keys of `e01-exact-volume` and `e04-curved-surface` as they stood when the fault was found.
  const volume = { accepted: ['144pi'], units: ['cm^3'] };
  const curved = { accepted: ['30pi'], units: ['cm^2'] };

  it.each([
    'V = 144π',
    'V=144pi',
    'v = 144 π',
    'V = 144π cm^3',
    'V = 144π cm³.',
    'Volume = 144π',
    'volume of cylinder = 144π cm^3',
    'V_1 = 144π',
    'V₁ = 144π',
    'V = ١٤٤π',
    'V = \\pi \\times 144',
  ])('144π accepts %s', (text) => expect(feedback(volume, text)).toBe('correct'));
  it('30π accepts A = 30π', () => expect(feedback(curved, 'A = 30π')).toBe('correct'));
  it('shows the answer back without its name, as a numeric answer is', () => {
    expect(run(volume, 'V = 144π cm^3').normalised).toBe('144*π cm^3');
  });

  it.each([
    'V = 144',
    'V = -144π',
    'V = 36π',
    'V = 452.4',
    'V = πr²h = 144π',
    'V = V = 144π',
    '144π = V',
    '2V = 144π',
    'V² = 144π',
    'V2 = 144π',
    'V ≤ 144π',
    'not 144π',
    'V 144π',
  ])('144π refuses %s', (text) => expect(run(volume, text).isCorrect).toBe(false));
  it('still asks for a required unit and says what is wrong', () => {
    const key = { ...volume, unit_required: true };
    expect(feedback(key, 'V = 144π')).toBe('missing_unit');
    expect(feedback(key, 'V = 144π cm^3')).toBe('correct');
    expect(feedback(volume, 'V₁ = 36π')).toBe('incorrect');
  });

  it('a key that is an equation keeps its own name', () => {
    expect(feedback({ accepted: ['y = 5'] }, 'y = 5')).toBe('correct');
    expect(feedback({ accepted: ['y = 5'] }, 'x = 5')).toBe('incorrect');
    expect(feedback({ accepted: ['y = 5'] }, '5')).toBe('incorrect');
    expect(feedback({ accepted: ['y = 2x + 3'] }, 'y = 2x + 3')).toBe('correct');
    expect(feedback({ accepted: ['y = 2x + 3'] }, 'z = 2x + 3')).toBe('incorrect');
    expect(feedback({ accepted: ['2x = 16'] }, 'y = 16')).toBe('incorrect');
  });
  it('a key that also lists the bare value takes any name, as a numeric key does', () => {
    expect(feedback({ accepted: ['5', 'y = 5'] }, 'x = 5')).toBe('correct');
    expect(feedback({ accepted: ['14pir^2', 'SA = 14pir^2'] }, 'A = 14πr²')).toBe('correct');
  });
  it('a letter that stands in its own value is not a name', () => {
    const key = { accepted: ['y = 3x + 4', '3x + 4'] };
    expect(feedback(key, 'x = 3x + 4')).toBe('incorrect');
    expect(feedback(key, 'n = 3x + 4')).toBe('correct');
    expect(feedback({ accepted: ['a^2'] }, 'A = a²')).toBe('correct');
    expect(feedback({ accepted: ['15'] }, 'x = 15')).toBe('correct');
  });
  it('an inequality has no name', () => {
    const key = { accepted: ['x<6', '6>x'] };
    expect(run(key, 'y = x<6').isCorrect).toBe(false);
    expect(run(key, 'x = 6').isCorrect).toBe(false);
    expect(run({ accepted: ['<'] }, 'x =<').isCorrect).toBe(false);
  });
  it('lists and ± pairs are read after the name', () => {
    expect(feedback({ accepted: ['2, 3, 5'] }, 'factors = 2, 3 and 5')).toBe('correct');
    expect(feedback({ accepted: ['2, 3, 5'] }, 'factors = 3, 2, 5')).toBe('incorrect');
    expect(feedback({ accepted: ['±13'] }, 'x = 13 or -13')).toBe('correct');
  });
});

describe('a point with its label', () => {
  const centre = { accepted: ['(3,2)', '3,2'] };

  it.each([
    'centre (3, 2)',
    'centre = (3, 2)',
    'Centre: (3, 2)',
    'the centre (3, 2).',
    'center(3,2)',
    'centre of rotation (3, 2)',
    'the centre of rotation = (3, 2)',
    'centre of enlargement: (3, 2)',
    'point (3, 2)',
    'point M (3, 2)',
    'midpoint = (3, 2)',
    'mid-point (3, 2)',
    'coordinates (3, 2)',
    'M = (3, 2)',
    'M(3, 2)',
    'M (٣، ٢)',
    "A' (3, 2)",
    'A’ = (3, 2)',
    'A″(3, 2)',
    'M = 3, 2',
    'x = 3, y = 2',
    'x=3,y=2',
    'X = 3; Y = 2',
    'x = 3 and y = 2',
    'x = ٣، y = ٢',
  ])('(3,2) accepts %s', (text) => expect(feedback(centre, text)).toBe('correct'));

  it.each([
    '(2, 3)',
    'centre (2, 3)',
    'centre = (2, 3)',
    'M(2, 3)',
    "A' = (2, 3)",
    '(-3, 2)',
    '(2½, 3)',
    'x = 2, y = 3',
    '2, 3',
  ])('(3,2) marks %s as incorrect, not invalid', (text) =>
    expect(feedback(centre, text)).toBe('incorrect'),
  );
  it.each([
    'not (3, 2)',
    'about (3, 2)',
    'not the centre (3, 2)',
    '2(3, 2)',
    '-(3, 2)',
    'y = 3, x = 2',
    'y = 2, x = 3',
    'x = 3 or y = 2',
    'a = 3, b = 2',
    'x = 3, y = 2, z = 1',
    'M = N = (3, 2)',
    '(3, 2) or (2, 3)',
  ])('(3,2) refuses %s', (text) => expect(run(centre, text).isCorrect).toBe(false));
  it.each(['(3, 2', '3, 2)', '(3)', '(3, 2, 1)', '(3; 1)', '(3, )', 'centre'])(
    '(3,2) does not call %s a point',
    (text) => expect(run(centre, text).isCorrect).toBe(false),
  );
  it('keeps invalid for text that is no point, and for a pair where no point was asked', () => {
    expect(feedback(centre, '(3, 2')).toBe('invalid');
    expect(feedback(centre, 'centre (3)?')).toBe('invalid');
    expect(feedback({ accepted: ['5'] }, '(2, 3)')).toBe('invalid');
  });
  it('a list of points is wrong, not unreadable, when a point is wrong', () => {
    const key = { accepted: ['(4,0),(0,6)'] };
    expect(feedback(key, '(4, 0), (0, 6)')).toBe('correct');
    expect(feedback(key, '(4, 0), (0, 5)')).toBe('incorrect');
    expect(feedback(key, '(4, 0)')).toBe('incorrect');
    expect(feedback(key, 'x = 4, y = 6')).toBe('incorrect');
  });
  it('a comma list without brackets is not a point: its x and y are not read', () => {
    expect(feedback({ accepted: ['6, -7'] }, 'x = 6, y = -7')).toBe('incorrect');
  });
});
