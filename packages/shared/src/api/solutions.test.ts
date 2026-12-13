import { describe, expect, it } from 'vitest';
import { plainFeedback } from './solutions.ts';

describe('plainFeedback', () => {
  it('keeps only right, wrong or not answered', () => {
    expect(plainFeedback(false, 'precision')).toBe('incorrect');
    expect(plainFeedback(false, 'missing_unit')).toBe('incorrect');
    expect(plainFeedback(true, 'correct')).toBe('correct');
    expect(plainFeedback(false, 'no_answer')).toBe('no_answer');
  });
});
