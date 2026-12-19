import { describe, expect, it } from 'vitest';

import { checkKeypadAnswers, keypadAnswers } from './keypad-check.ts';
import { lessonPackSchema, type LessonPackInput } from './pack.ts';

function questions(list: LessonPackInput['questions']) {
  return lessonPackSchema.parse({
    format: 'ig-skool/lesson-pack',
    version: 1,
    lesson: { title: 'Test lesson' },
    questions: list,
  }).questions;
}

const exact = (ref: string, accepted: string[]) => ({
  ref,
  type: 'exact' as const,
  stem_md: 'Answer.',
  answer_key: { accepted },
});

describe('the keypad check (W180)', () => {
  it('passes answers the keypad can type, in the keypad spelling', () => {
    const qs = questions([
      exact('roots', ['+-13', '13, -13']),
      exact('ineq', ['x>=-4']),
      exact('primes', ['2^2*3*5']),
      {
        ref: 'area',
        type: 'numeric',
        stem_md: 'Area?',
        answer_key: { value: 12, units: ['cm^2'], unit_required: true },
      },
      {
        ref: 'angle',
        type: 'numeric',
        stem_md: 'Angle?',
        answer_key: { value: 45, kind: 'bearing' },
      },
      {
        ref: 'pick',
        type: 'mcq',
        stem_md: 'Pick.',
        options: [
          { id: 'a', text_md: 'A' },
          { id: 'b', text_md: 'B' },
        ],
        answer_key: { correct: 'a' },
      },
    ]);
    expect(checkKeypadAnswers(qs)).toEqual([]);
    const [roots, ineq] = qs;
    if (!roots || !ineq) throw new Error('questions');
    expect(keypadAnswers(roots)).toContain('±13');
    expect(keypadAnswers(ineq)).toEqual(['x≥-4']);
  });

  it('fails a question whose every right answer needs a sign the keypad lacks', () => {
    const qs = questions([exact('factorial', ['5!']), exact('dots', ['11, 13, 15, …'])]);
    const problems = checkKeypadAnswers(qs);
    expect(problems).toHaveLength(2);
    expect(problems[0]).toMatch(/^factorial: no right answer can be typed/);
  });
});
