// Finds the lesson folders of content/: content/year-<n>/<unit>/<lesson>/ with a pack.json.
// A folder's key (`year-8/01-integers/1-1-factors-multiples-primes`) names it on the project.
import { existsSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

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

/** Every lesson folder under `contentDir`, in course order. */
export function discover(contentDir) {
  const lessons = [];
  for (const yearFolder of dirs(contentDir).filter((n) => YEAR.test(n))) {
    const year = Number(YEAR.exec(yearFolder)[1]);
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
