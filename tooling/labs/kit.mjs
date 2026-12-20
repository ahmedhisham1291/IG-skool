// The lab kit (tooling/labs/kit): one shared copy of the lab shell, the characters, dragging, the
// working lines, the self-check and the progress report. A lesson lab is written as lab.src.html
// with two markers, and this script writes the self-contained lab.html that labs.mjs bundles:
//   <!-- lab-kit: css -->   in the head, before the lab's own <style>
//   <!-- lab-kit: js -->    in the body, before the lab's own <script>
//
//   node tooling/labs/kit.mjs           write every lab.html from its lab.src.html
//   node tooling/labs/kit.mjs --check   CI: fail when a lab.html is not what its source builds to

import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..', '..');
const DIRS = ['content', 'pilots/labs'];
const NOTE =
  '<!-- Built by tooling/labs/kit.mjs from lab.src.html and the lab kit: edit those. -->';

/** The lab page with the kit put in place of its markers. */
export function buildLab(src, css, js) {
  for (const marker of ['css', 'js']) {
    const count = src.split(`<!-- lab-kit: ${marker} -->`).length - 1;
    if (count !== 1) throw new Error(`needs exactly one <!-- lab-kit: ${marker} --> marker`);
  }
  const indent = (text, pad) =>
    text
      .trimEnd()
      .split('\n')
      .map((l) => (l ? pad + l : l))
      .join('\n');
  return src
    .replace(
      '<!-- lab-kit: css -->',
      () => `${NOTE}\n    <style>\n${indent(css, '      ')}\n    </style>`,
    )
    .replace('<!-- lab-kit: js -->', () => `<script>\n${indent(js, '      ')}\n    </script>`);
}

function findSources(dir) {
  const out = [];
  let names;
  try {
    names = readdirSync(dir);
  } catch {
    return out;
  }
  for (const name of names) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) out.push(...findSources(path));
    else if (name === 'lab.src.html') out.push(path);
  }
  return out;
}

/** Formatted as the repository formats HTML, so the format check and this script agree. */
async function format(html, file) {
  const prettier = await import('prettier');
  const options = (await prettier.resolveConfig(file)) ?? {};
  return prettier.format(html, { ...options, filepath: file });
}

async function main() {
  const check = process.argv.includes('--check');
  const css = readFileSync(join(HERE, 'kit', 'kit.css'), 'utf8');
  const js = readFileSync(join(HERE, 'kit', 'kit.js'), 'utf8');
  const stale = [];
  const sources = DIRS.flatMap((d) => findSources(join(ROOT, d))).sort();
  for (const src of sources) {
    const target = join(dirname(src), 'lab.html');
    const built = await format(buildLab(readFileSync(src, 'utf8'), css, js), target);
    let current = null;
    try {
      current = readFileSync(target, 'utf8');
    } catch {
      current = null;
    }
    if (current === built) continue;
    if (check) stale.push(relative(ROOT, target));
    else writeFileSync(target, built);
  }
  if (stale.length) {
    console.error(`Lab kit: out of date, run node tooling/labs/kit.mjs:\n  ${stale.join('\n  ')}`);
    process.exit(1);
  }
  console.log(`Lab kit: ${sources.length} labs ${check ? 'up to date' : 'built'}.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
