// Nothing a kid sees may lead to a withdrawn item (docs/adr/0129): a pack or unit-test.json with
// `withdrawn`. A recap item may not cover one, a chapter exam may not take its questions, and no
// file of an item that stays may name its folder (a link, a shared lab, a line of a script).
// check.mjs runs this over content/.
import { readdirSync, readFileSync } from 'node:fs';
import { basename, dirname, extname, join, relative, sep } from 'node:path';

/** The files whose text may lead a kid somewhere. */
const TEXT = new Set(['.json', '.html', '.js', '.mjs', '.md', '.vtt', '.svg']);
/** Files of the authors: no kid sees them, so they may name a withdrawn item. */
const AUTHORS = /^(README\.md|answer-checks\.json|.*\.test\.mjs)$/;

const escaped = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** True when `text` names the lesson folder, also as its lab (`y8-<folder>`) or in a path. */
export function namesFolder(text, folder) {
  return new RegExp(`(?<![a-z0-9-])(?:y\\d+-)?${escaped(folder)}(?![a-z0-9-])`).test(text);
}

/**
 * The problems of one content tree. `packs`: Map of lesson key to its parsed pack. `tests`: Map of
 * unit key to its parsed unit-test.json. `files`: { key, file, text } for each text file of a
 * lesson folder, `file` for the message.
 */
export function withdrawnProblems({ packs, tests, files }) {
  const problems = [];
  const folders = new Map();
  for (const key of packs.keys()) folders.set(basename(key), (folders.get(basename(key)) ?? 0) + 1);
  // Two books may have a folder of the same name: then only its unit and folder name it.
  const nameOf = (key) =>
    folders.get(basename(key)) === 1 ? basename(key) : key.split('/').slice(1).join('/');
  const gone = new Set([...packs].filter(([, p]) => p.lesson?.withdrawn).map(([key]) => key));
  for (const [key, pack] of packs) {
    if (gone.has(key)) continue;
    for (const cover of pack.lesson?.covers ?? [])
      if (gone.has(cover))
        problems.push(
          `content/${key}/pack.json lesson.covers: ${cover} is withdrawn; take it out, or withdraw the recap too`,
        );
  }
  for (const [unit, test] of tests) {
    if (test.withdrawn) continue;
    const lessons = new Set((test.items ?? []).flatMap((i) => (i.lesson ? [i.lesson] : [])));
    for (const lesson of lessons)
      if (gone.has(`${unit}/${lesson}`)) {
        const refs = test.items.filter((i) => i.lesson === lesson).map((i) => i.ref);
        problems.push(
          `content/${unit}/unit-test.json: the exam uses ${refs.join(', ')} of ${lesson}, which is withdrawn; use other questions, or withdraw the unit test too`,
        );
      }
  }
  for (const { key, file, text } of files) {
    if (gone.has(key)) continue;
    for (const other of gone) {
      // A recap's covers are named above, with what to do.
      if (packs.get(key)?.lesson?.covers?.includes(other) && basename(file) === 'pack.json')
        continue;
      if (namesFolder(text, nameOf(other)))
        problems.push(`${file}: names ${other}, which is withdrawn; take the link out`);
    }
  }
  return problems;
}

/** Every text file under the lesson folder of a pack.json. */
function textFiles(dir) {
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && TEXT.has(extname(e.name)) && !AUTHORS.test(e.name))
    .map((e) => join(e.parentPath, e.name));
}

/** The problems of `content/` under `root`; the text files are read only when something is withdrawn. */
export function checkWithdrawn(root, packFiles, testFiles) {
  const keyOf = (file) => relative(join(root, 'content'), dirname(file)).split(sep).join('/');
  const read = (file) => JSON.parse(readFileSync(file, 'utf8'));
  const packs = new Map(packFiles.map((f) => [keyOf(f), read(f)]));
  const tests = new Map(testFiles.map((f) => [keyOf(f), read(f)]));
  const any = [...packs.values()].some((p) => p.lesson?.withdrawn);
  const files = any
    ? packFiles.flatMap((pack) =>
        textFiles(dirname(pack)).map((file) => ({
          key: keyOf(pack),
          file: relative(root, file),
          text: readFileSync(file, 'utf8'),
        })),
      )
    : [];
  return withdrawnProblems({ packs, tests, files });
}
