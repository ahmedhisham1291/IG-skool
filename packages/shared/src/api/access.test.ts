import { describe, expect, it } from 'vitest';
import { accessFactsFrom, canOpenLesson } from './access.ts';

describe('lesson access for display', () => {
  it('opens lessons only while the free period is exactly true', () => {
    expect(canOpenLesson(accessFactsFrom(true))).toBe(true);
    expect(canOpenLesson(accessFactsFrom(false))).toBe(false);
    expect(canOpenLesson(accessFactsFrom('true'))).toBe(false);
    expect(canOpenLesson(accessFactsFrom(undefined))).toBe(false);
  });
});
