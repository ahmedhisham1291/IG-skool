// No symbolic links where the publishing job serves files (review O-1, docs/adr/0116): the rich
// renderer serves a scene's page from content/ and the shared cast, and reads each file with a
// call that follows links, so a committed link could hand it a file outside the repository.
//
//   node tooling/content-check/links.mjs            check content/ and tooling/rich-video/cast/
//   node tooling/content-check/links.mjs <dir>...   check these folders instead (tests)
//
// It walks the checked-out tree (not the git index), never follows a link, prints one `::error::`
// line per link and exits 1 when it finds any. A folder that does not exist is skipped.
import { lstatSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const SERVED = ['content', 'tooling/rich-video/cast'];

function lstatOrNull(file) {
  try {
    return lstatSync(file);
  } catch {
    return null;
  }
}

/** Every symbolic link at or under `dir`, as a path relative to `base`; links are not followed. */
export function linksUnder(dir, base = ROOT) {
  const found = [];
  const walk = (file) => {
    const stat = lstatOrNull(file);
    if (!stat) return;
    if (stat.isSymbolicLink()) {
      found.push(path.relative(base, file) || file);
      return;
    }
    if (!stat.isDirectory()) return;
    for (const name of readdirSync(file).sort()) walk(path.join(file, name));
  };
  walk(path.resolve(base, dir));
  return found;
}

function main(dirs) {
  const links = dirs.flatMap((dir) => linksUnder(dir));
  for (const link of links) {
    console.log(`::error file=${link}::symbolic link where lessons are served: ${link}`);
  }
  if (links.length > 0) {
    process.exitCode = 1;
    return;
  }
  console.log(`no symbolic links under ${dirs.join(', ')}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  main(args.length > 0 ? args.map((dir) => path.resolve(dir)) : SERVED);
}
