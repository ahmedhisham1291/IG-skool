import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SCHOOL_YEAR,
  SCHOOL_YEARS,
  isSchoolYear,
  schoolYearSchema,
} from './school-year.ts';

describe('school years', () => {
  it('are Year 7 to Year 12, with Year 7 as the default', () => {
    expect(SCHOOL_YEARS).toEqual([7, 8, 9, 10, 11, 12]);
    expect(DEFAULT_SCHOOL_YEAR).toBe(7);
  });

  it('refuses anything else, as the database does', () => {
    for (const value of [6, 13, 7.5, '7', null, undefined, 0]) {
      expect(schoolYearSchema.safeParse(value).success).toBe(false);
      expect(isSchoolYear(value)).toBe(false);
    }
    expect(schoolYearSchema.parse(12)).toBe(12);
  });
});
