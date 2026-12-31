// Finds the lesson folders of content/: content/year-<n>/<unit>/<lesson>/ with a pack.json.
// A folder's key (`year-8/01-integers/1-1-factors-multiples-primes`) names it on the project.
// A unit belongs to the year's main course (config.json) unless the year's courses.json lists it
// under an extra course (docs/adr/0066); the key is the same either way. A year with books.json
// places its lessons in the units of its books (docs/adr/0108): `place` on each lesson.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import {
  examUnitsOf,
  parseYearBooks,
  parseYearCourses,
  mainUnitTitle,
  placeLessons,
  YEAR_BOOKS_FILE,
  foldersOfBooks,
  YEAR_COURSES_FILE,
} from '@ig-skool/shared';

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const YEAR = /^year-(7|8|9|10|11|12)$/;

const dirs = (dir) =>
  existsSync(dir)
    ? readdirSync(dir)
        .filter((n) => statSync(path.join(dir, n)).isDirectory())
        .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
    : [];

/**
 * A unit folder's place and title: the main book's own title from books.json when it names one
 * ("Expressions, formulae and equations", docs/adr/0117), else from the folder's name.
 */
export function unitOfYear(folder, books) {
  const unit = unitOf(folder);
  const title = books ? mainUnitTitle(books, folder) : null;
  return title ? { ...unit, title } : unit;
}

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

/** The books of a year folder (books.json), or null without the file. Throws when it is wrong. */
export function booksOf(yearDir) {
  const file = path.join(yearDir, YEAR_BOOKS_FILE);
  if (!existsSync(file)) return null;
  const parsed = parseYearBooks(readFileSync(file, 'utf8'));
  if (!parsed.ok) throw new Error(`books_invalid ${file}: ${parsed.issues.join('; ')}`);
  return parsed.books;
}

/** Sets `place` on the lessons of one year when the year has books (null otherwise). */
function placeYear(yearLessons, books) {
  const places = books ? placeLessons(books, yearLessons) : new Map();
  const folders = books ? foldersOfBooks(books) : new Map();
  for (const l of yearLessons) {
    l.place = places.get(l.folder) ?? null;
    /** The book unit a unit folder belongs to wholly (docs/adr/0112), for its unit test. */
    l.unitSection = folders.get(l.key.split('/')[1]) ?? null;
    /** The book of the lesson's unit folder, for the unit's end-of-unit test. */
    l.unitBook = l.unitSection?.book ?? (books ? books.main.title : null);
    /** The year's main book: only its units may take over a unit without a book (A-27). */
    l.mainBook = books ? books.main.title : null;
  }
}

/**
 * A unit of a request with its take-over sign (A-27, docs/adr/0108): a unit of the year's main
 * book may take over a unit of its title made before the year had books, another book's never.
 * Added after the hashes are taken, so the sign never makes a lesson or unit test import again.
 */
export function signed(section, mainBook) {
  return section.book === undefined ? section : { ...section, adopt: section.book === mainBook };
}

/** Every lesson folder under `contentDir`, in course order. */
export function discover(contentDir) {
  const lessons = [];
  for (const yearFolder of dirs(contentDir).filter((n) => YEAR.test(n))) {
    const year = Number(YEAR.exec(yearFolder)[1]);
    const courses = coursesOf(path.join(contentDir, yearFolder));
    const books = booksOf(path.join(contentDir, yearFolder));
    const yearStart = lessons.length;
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
          unit: unitOfYear(unitFolder, books),
          course: courses.get(unitFolder) ?? null,
          position: index,
          // A rich video (video-rich/, docs/adr/0116) takes the place of a scenes.js video.
          rich: existsSync(path.join(dir, 'video-rich', 'voice.json')),
          hasVideo:
            existsSync(path.join(dir, 'video', 'scenes.js')) ||
            existsSync(path.join(dir, 'video-rich', 'voice.json')),
          hasLab: existsSync(path.join(dir, 'lab.html')),
        });
      });
    }
    placeYear(lessons.slice(yearStart), books);
  }
  return lessons;
}

/**
 * The units of exams without lessons (docs/adr/0183): the folders under `exams` of books.json, in
 * the shape unitsOf() gives a unit with lessons. Throws when a listed folder has no unit-test.json.
 */
export function examUnits(contentDir) {
  return dirs(contentDir)
    .filter((n) => YEAR.test(n))
    .flatMap((yearFolder) => {
      const yearDir = path.join(contentDir, yearFolder);
      const books = booksOf(yearDir);
      return [...(books ? examUnitsOf(books) : [])].map(([folder, section]) => {
        const dir = path.join(yearDir, folder);
        if (!existsSync(path.join(dir, 'unit-test.json')))
          throw new Error(`books_invalid ${yearFolder}: no unit-test.json in ${folder}`);
        return {
          key: `${yearFolder}/${folder}`,
          dir,
          year: Number(YEAR.exec(yearFolder)[1]),
          unit: null,
          course: null,
          book: section.book,
          section: { ...section, exams_only: true },
          main: books.main.title,
        };
      });
    });
}

/** The lessons a run works on: all, one year, or the folders named (paths or keys). */
/** Units of exams (examUnits) are chosen the same way: by all, by year or by their folder. */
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
