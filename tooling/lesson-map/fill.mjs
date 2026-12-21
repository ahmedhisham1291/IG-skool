// Shows every chapter and every one-topic lesson of the map (docs/adr/0117, W204). The owner,
// 20 Dec 2026: "Chapter by chapter, I need you to show everything. And keep it empty, and we will
// fill it chapter by chapter." Writes a coming-soon pack (title and idea, no questions, no quiz)
// for each map lesson that has no folder yet, in its book's unit folder; lists every Learner 9
// unit in the map's order in books.json; and names every unit of a year's main book with the
// book's own title (commas included). Folders that exist are never touched.
// Usage: node tooling/lesson-map/fill.mjs [--check]   (--check fails when anything is missing)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lessonFolder, slugOf } from './apply.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const contentDir = path.join(root, 'content');

/** Where a book lives: its year folder, whether it is the year's main book, its unit numbers. */
export const BOOK_HOMES = {
  'Learner 7': { year: 'year-7', main: true, offset: 0 },
  'Learner 8': { year: 'year-8', main: true, offset: 0 },
  'Learner 9': { year: 'year-8', main: false, offset: 100 },
};

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const writeJson = (file, value) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
};
const dirsOf = (dir) =>
  fs.existsSync(dir)
    ? fs.readdirSync(dir).filter((n) => fs.statSync(path.join(dir, n)).isDirectory())
    : [];

/** The unit folder of a book's chapter: the one of its number, else a new `NN-<title>`. */
export function unitFolderOf(book, unit, existing) {
  const home = BOOK_HOMES[book];
  const number = home.offset + unit.number;
  const found = existing.find((n) => Number(n.split('-')[0]) === number);
  return found ?? `${String(number).padStart(2, '0')}-${slugOf(unit.title, 60)}`;
}

// A map idea the content check refuses as a plain summary (a negative number outside maths).
const SUMMARIES = { 'L7-11.3a': 'Recognise lines parallel to the axes, such as x = 2.' };

/** The pack of a lesson that is planned but has nothing in it yet. */
export function comingSoonPack(item) {
  return {
    format: 'ig-skool/lesson-pack',
    version: 1,
    lesson: { title: item.title, summary: SUMMARIES[item.id] ?? item.idea, coming_soon: true },
    questions: [],
  };
}

/**
 * The plan: for each map lesson its content key and whether its folder must be written; the
 * Learner 9 units for books.json; the main-book unit titles per year folder.
 */
export function plan(map) {
  const units = new Map(
    Object.values(BOOK_HOMES).map((h) => [h.year, dirsOf(path.join(contentDir, h.year))]),
  );
  const lessons = [];
  const otherBooks = new Map();
  const mainTitles = new Map();
  for (const book of map.books) {
    const home = BOOK_HOMES[book.title];
    if (!home) throw new Error(`no home for ${book.title}`);
    const bookUnits = [];
    for (const unit of book.units) {
      const folder = unitFolderOf(book.title, unit, units.get(home.year));
      const listed = [];
      for (const item of unit.items) {
        if (item.kind === 'recap') {
          listed.push(item.source.split('/').at(-1));
          continue;
        }
        const key = map.applied[item.id] ?? `${home.year}/${folder}/${lessonFolder(item)}`;
        const exists = fs.existsSync(path.join(contentDir, key, 'pack.json'));
        lessons.push({ id: item.id, key, item, exists });
        listed.push(key.split('/').at(-1));
      }
      if (home.main) {
        const titles = mainTitles.get(home.year) ?? [];
        titles.push({ folder, title: unit.title });
        mainTitles.set(home.year, titles);
      } else bookUnits.push({ number: unit.number, title: unit.title, folder, lessons: listed });
    }
    if (!home.main) otherBooks.set(book.title, { year: home.year, units: bookUnits });
  }
  return { lessons, otherBooks, mainTitles };
}

/** Folder names are a year's lesson ids in books.json: each must be unique in its year. */
export function duplicateFolders(keys) {
  const seen = new Map();
  const twice = [];
  for (const key of keys) {
    const [year, , folder] = key.split('/');
    const id = `${year}/${folder}`;
    if (seen.has(id) && seen.get(id) !== key) twice.push(folder);
    seen.set(id, key);
  }
  return twice;
}

function yearFolders(year) {
  const keys = [];
  for (const unit of dirsOf(path.join(contentDir, year)))
    for (const lesson of dirsOf(path.join(contentDir, year, unit)))
      if (fs.existsSync(path.join(contentDir, year, unit, lesson, 'pack.json')))
        keys.push(`${year}/${unit}/${lesson}`);
  return keys;
}

function booksFile(year, mainTitles, otherBooks) {
  const file = path.join(contentDir, year, 'books.json');
  const books = readJson(file);
  books.main = { title: books.main.title, units: mainTitles.get(year) ?? [] };
  books.books = books.books.map((b) => {
    const other = otherBooks.get(b.title);
    if (!other || other.year !== year) return b;
    return {
      ...b,
      units: other.units.map(({ number, title, folder, lessons }) => ({
        number,
        title,
        folder,
        lessons: lessons.map((lesson) => ({ lesson })),
      })),
    };
  });
  return { file, books };
}

export function fill(map, { write }) {
  const { lessons, otherBooks, mainTitles } = plan(map);
  const missing = lessons.filter((l) => !l.exists);
  if (write)
    for (const l of missing) {
      const dir = path.join(contentDir, l.key);
      writeJson(path.join(dir, 'pack.json'), comingSoonPack(l.item));
      fs.writeFileSync(
        path.join(dir, 'README.md'),
        `# ${l.item.title}\n\nOne-topic lesson ${l.id} (docs/adr/0112), shown as coming soon ` +
          `(docs/adr/0117): ${l.item.idea}\n\nIts quiz, notes, common mistakes, video and lab ` +
          'come later. With a quiz of at least 3 questions, remove `coming_soon` from pack.json.\n',
      );
    }
  const files = [...new Set(Object.values(BOOK_HOMES).map((h) => h.year))].map((year) =>
    booksFile(year, mainTitles, otherBooks),
  );
  const stale = files.filter(({ file, books }) => {
    const same = JSON.stringify(readJson(file)) === JSON.stringify(books);
    if (!same && write) writeJson(file, books);
    return !same;
  });
  const twice = Object.values(BOOK_HOMES).flatMap((h) =>
    duplicateFolders(
      [...yearFolders(h.year), ...lessons.map((l) => l.key)].filter((k) =>
        k.startsWith(`${h.year}/`),
      ),
    ),
  );
  return { lessons, missing, stale: stale.map((s) => s.file), twice };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const map = readJson(path.join(contentDir, 'year-8/lesson-map.json'));
  const check = process.argv.includes('--check');
  const { lessons, missing, stale, twice } = fill(map, { write: !check });
  if (twice.length > 0) throw new Error(`lesson folders twice in a year: ${twice.join(', ')}`);
  if (check && (missing.length > 0 || stale.length > 0)) {
    console.error(`lesson-map.fill missing=${missing.length} stale=${stale.length}`);
    process.exit(1);
  }
  console.log(`lesson-map.fill lessons=${lessons.length} written=${check ? 0 : missing.length}`);
}
