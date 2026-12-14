// Finds the lesson folders of content/: content/year-<n>/<unit>/<lesson>/ with a pack.json.
// A folder's key (`year-8/01-integers/1-1-factors-multiples-primes`) names it on the project.
// A unit belongs to the year's main course (config.json) unless the year's courses.json lists it
// under an extra course (docs/adr/0066); the key is the same either way.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { parseYearCourses, YEAR_COURSES_FILE } from '@ig-skool/shared';

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const YEAR = /^year-(7|8|9|10|11|12)$/;

const dirs = (dir) =>
  existsSync(dir)
    ? readdirSync(dir)
        .filter((n) => statSync(path.join(dir, n)).isDirectory())
        .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
    : [];

/** "01-integers" -> { position: 1, title: "Integers" }. */
export function unitOf(folder) {
  const match = /^(\d+)-(.+)$/.exec(folder);
  const words = (match ? match[2] : folder).split('-').join(' ');
  return {
    position: match ? Number(match[1]) : 0,
    title: words.charAt(0).toUpperCase() + words.slice(1),
  };
}

/**
 * The extra courses of a year folder by unit folder: `Map<unit, { slug, title, position? }>`.
 * Empty without courses.json. Throws when the file is wrong or names a unit that is not there.
 */
export function coursesOf(yearDir) {
  const file = path.join(yearDir, YEAR_COURSES_FILE);
  const byUnit = new Map();
  if (!existsSync(file)) return byUnit;
  const where = `${path.basename(yearDir)}/${YEAR_COURSES_FILE}`;
  const parsed = parseYearCourses(readFileSync(file, 'utf8'));
  if (!parsed.ok) throw new Error(`courses_invalid ${where}: ${parsed.issues.join('; ')}`);
  const units = new Set(dirs(yearDir));
  for (const { units: listed, ...course } of parsed.courses) {
    for (const unit of listed) {
      if (!units.has(unit)) throw new Error(`courses_invalid ${where}: no unit folder ${unit}`);
      byUnit.set(unit, course);
    }
  }
  return byUnit;
}

/** Every lesson folder under `contentDir`, in course order. */
export function discover(contentDir) {
  const lessons = [];
  for (const yearFolder of dirs(contentDir).filter((n) => YEAR.test(n))) {
    const year = Number(YEAR.exec(yearFolder)[1]);
    const courses = coursesOf(path.join(contentDir, yearFolder));
    for (const unitFolder of dirs(path.join(contentDir, yearFolder)).filter((n) => SLUG.test(n))) {
      const unitDir = path.join(contentDir, yearFolder, unitFolder);
      const folders = dirs(unitDir).filter(
        (n) => SLUG.test(n) && existsSync(path.join(unitDir, n, 'pack.json')),
      );
      folders.forEach((folder, index) => {
        const dir = path.join(unitDir, folder);
        lessons.push({
          key: `${yearFolder}/${unitFolder}/${folder}`,
          dir,
          year,
          folder,
          unit: unitOf(unitFolder),
          course: courses.get(unitFolder) ?? null,
          position: index,
          hasVideo: existsSync(path.join(dir, 'video', 'scenes.js')),
          hasLab: existsSync(path.join(dir, 'lab.html')),
        });
      });
    }
  }
  return lessons;
}

/** The lessons a run works on: all, one year, or the folders named (paths or keys). */
export function select(lessons, { all, year, only }) {
  let chosen = lessons;
  if (year) chosen = chosen.filter((l) => l.year === year);
  if (only.length > 0) {
    const wanted = only.map((o) => o.replace(/\\/g, '/').replace(/\/+$/, ''));
    chosen = chosen.filter((l) =>
      wanted.some(
        (w) =>
          w === l.key ||
          w.endsWith(`/${l.key}`) ||
          l.key.startsWith(`${w}/`) ||
          w.endsWith(`content/${l.key}`),
      ),
    );
  } else if (!all && !year) chosen = [];
  return chosen;
}

/**
 * The subject a lesson goes into: the year's main course from config.json, or the extra course
 * its unit is listed under in the year's courses.json (adr 0066). A main-course request is the
 * same as before extra courses existed, so its pack hash does not change.
 */
export function subjectOf(lesson, config) {
  const main = config.subjects[String(lesson.year)];
  if (!main)
    throw new Error(`no_subject_for_year_${lesson.year} (tooling/content-publish/config.json)`);
  if (!lesson.course) return main;
  if (lesson.course.slug === main.slug)
    throw new Error(`course_slug_is_the_main_course ${lesson.course.slug} (courses.json)`);
  const { slug, title, position } = lesson.course;
  return position === undefined ? { slug, title } : { slug, title, position };
}

/** One line per course the chosen lessons go into, for the run log and a dry run. */
export function courseLines(lessons, config) {
  const counts = new Map();
  for (const l of lessons) {
    let subject;
    try {
      subject = subjectOf(l, config);
    } catch {
      continue;
    }
    const key = `year=${l.year} subject=${subject.slug}`;
    const known = counts.get(key) ?? { subject, extra: Boolean(l.course), n: 0 };
    known.n += 1;
    counts.set(key, known);
  }
  return [...counts].map(
    ([key, { subject, extra, n }]) =>
      `publish.course ${key} title="${subject.title}" ${extra ? 'extra' : 'main'} lessons=${n}`,
  );
}
