// School years. A kid has one and a subject belongs to one; a kid sees the subjects of their own
// year only (adr 0030). Years 7 to 9 are Cambridge Lower Secondary, 10 and 11 IGCSE, 12 AS and
// A Level. Which course a year holds is data (its subjects), not code.
import { z } from 'zod';

export const SCHOOL_YEARS = [7, 8, 9, 10, 11, 12] as const;
export type SchoolYear = (typeof SCHOOL_YEARS)[number];

/** The year of new subjects and of kids made before school years existed. */
export const DEFAULT_SCHOOL_YEAR: SchoolYear = 7;

export const schoolYearSchema = z.literal(SCHOOL_YEARS);

export function isSchoolYear(value: unknown): value is SchoolYear {
  return schoolYearSchema.safeParse(value).success;
}
