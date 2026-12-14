// The courses of a school year in content/ (W66b, docs/adr/0066). A year folder holds one course
// by default: the year's main subject, named in tooling/content-publish/config.json. A year that
// holds more (Year 9: its own course and a bridging course to Year 10) lists the extra courses
// in `content/year-<n>/courses.json`, each with the unit folders that belong to it. Unit and
// lesson folders stay where they are, so a lesson's key (`year-<n>/<unit>/<lesson>`) never
// changes when a course is added.
import { z } from 'zod';
import { formatPath } from './pack.ts';

export const YEAR_COURSES_FILE = 'courses.json';
export const YEAR_COURSES_FORMAT = 'ig-skool/year-courses';
export const YEAR_COURSES_MAX = 5;

const slug = z
  .string()
  .max(60)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);

export const yearCourseSchema = z.strictObject({
  slug,
  title: z.string().trim().min(1).max(120),
  /** The subject's place among the subjects; left out: after every subject made before it. */
  position: z.number().int().min(0).max(10_000).optional(),
  /** The unit folders of this year that belong to this course. */
  units: z.array(slug).min(1).max(50),
});

export const yearCoursesSchema = z
  .strictObject({
    format: z.literal(YEAR_COURSES_FORMAT),
    version: z.literal(1),
    courses: z.array(yearCourseSchema).min(1).max(YEAR_COURSES_MAX),
  })
  .superRefine((value, ctx) => {
    const slugs = new Set<string>();
    const units = new Set<string>();
    value.courses.forEach((course, i) => {
      if (slugs.has(course.slug))
        ctx.addIssue({ code: 'custom', path: ['courses', i, 'slug'], message: 'slug twice' });
      slugs.add(course.slug);
      course.units.forEach((unit, j) => {
        if (units.has(unit))
          ctx.addIssue({
            code: 'custom',
            path: ['courses', i, 'units', j],
            message: 'unit in two courses',
          });
        units.add(unit);
      });
    });
  });

export type YearCourse = z.infer<typeof yearCourseSchema>;
export type YearCourses = z.infer<typeof yearCoursesSchema>;

export type YearCoursesParse =
  { ok: true; courses: YearCourse[] } | { ok: false; issues: string[] };

/** Reads a `courses.json` text; the issues name the path of each problem. */
export function parseYearCourses(text: string): YearCoursesParse {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, issues: ['not JSON'] };
  }
  const parsed = yearCoursesSchema.safeParse(json);
  if (parsed.success) return { ok: true, courses: parsed.data.courses };
  return {
    ok: false,
    issues: parsed.error.issues
      .slice(0, 10)
      .map((issue) => `${formatPath(issue.path) || '(file)'}: ${issue.message}`),
  };
}
