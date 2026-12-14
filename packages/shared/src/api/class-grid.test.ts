import { describe, expect, it } from 'vitest';
import { isCompleteGrid } from './class-grid.ts';

const A = 'kid-a';
const B = 'kid-b';
const cell = (kid_id: string, lesson_id: string) => ({ kid_id, lesson_id });
const kid = (kid_id: string, lessons_total: number) => ({ kid_id, lessons_total });

describe('isCompleteGrid', () => {
  const whole = [cell(A, 'l1'), cell(A, 'l2'), cell(B, 'l1'), cell(B, 'l2')];

  it('accepts one cell for every kid and lesson', () => {
    expect(isCompleteGrid([kid(A, 2), kid(B, 2)], whole)).toBe(true);
    expect(isCompleteGrid([], [])).toBe(true);
  });

  it('refuses a kid the summary counts lessons for whose rows did not arrive', () => {
    expect(isCompleteGrid([kid(A, 2), kid(B, 2)], whole.slice(0, 2))).toBe(false);
  });

  it('accepts a kid with no lesson in their school year and no rows', () => {
    expect(isCompleteGrid([kid(A, 2), kid(B, 0)], whole.slice(0, 2))).toBe(true);
  });

  it('refuses a missing cell and a pair that comes twice', () => {
    expect(isCompleteGrid([kid(A, 2), kid(B, 2)], whole.slice(0, 3))).toBe(false);
    expect(isCompleteGrid([kid(A, 2), kid(B, 2)], [...whole, cell(B, 'l2')])).toBe(false);
  });
});
