import { describe, expect, it } from 'vitest';
import { parseYearCourses } from './courses.ts';

const file = (courses: unknown) =>
  JSON.stringify({ format: 'ig-skool/year-courses', version: 1, courses });
const bridging = {
  slug: 'bridging-to-year-10',
  title: 'Bridging to Year 10',
  position: 2,
  units: ['20-bridging-algebra'],
};

describe('parseYearCourses', () => {
  it('reads the extra courses of a year', () => {
    const parsed = parseYearCourses(file([bridging]));
    expect(parsed).toEqual({ ok: true, courses: [bridging] });
  });

  it('lets the position be left out', () => {
    expect(parseYearCourses(file([{ ...bridging, position: undefined }])).ok).toBe(true);
  });

  it('refuses a unit in two courses, a slug twice, unknown fields and bad slugs', () => {
    const twice = parseYearCourses(
      file([bridging, { ...bridging, slug: 'other', units: ['20-bridging-algebra'] }]),
    );
    expect(twice).toEqual({ ok: false, issues: ['courses[1].units[0]: unit in two courses'] });
    const slugTwice = parseYearCourses(file([bridging, { ...bridging, units: ['21-x'] }]));
    expect(slugTwice.ok).toBe(false);
    expect(parseYearCourses(file([{ ...bridging, colour: 'blue' }])).ok).toBe(false);
    expect(parseYearCourses(file([{ ...bridging, slug: 'Bridging Year' }])).ok).toBe(false);
    expect(parseYearCourses(file([{ ...bridging, units: [] }])).ok).toBe(false);
    expect(parseYearCourses(file([])).ok).toBe(false);
  });

  it('says when the file is not JSON or not the format', () => {
    expect(parseYearCourses('{')).toEqual({ ok: false, issues: ['not JSON'] });
    expect(parseYearCourses(JSON.stringify({ courses: [bridging] })).ok).toBe(false);
  });
});
