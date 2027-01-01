// The lab kit (tooling/labs/kit): one shared copy of the lab shell, the characters, dragging, the
// working lines, the self-check and the progress report. A lesson lab is written as lab.src.html
// with two markers, and this script writes the self-contained lab.html that labs.mjs bundles:
//   <!-- lab-kit: css -->   in the head, before the lab's own <style>
//   <!-- lab-kit: js -->    in the body, before the lab's own <script>
// A lab that tells a story with the kids of its video adds a third one after them; it then also gets
// kit/story.css and kit/story.js (`Story`) and the portraits of the kids it names (cast.mjs):
//   <!-- lab-kit: story yassin youssef hadeer -->
// A plain lab (docs/adr/0156) adds <!-- lab-kit: plain --> instead: kit/plain.css and kit/plain.js (`Lab`).
//   <!-- lab-kit: with charts -->   after it: kit/charts.css and kit/charts.js (`Charts`), for a chapter of charts
//   <!-- lab-kit: with charts pairs -->   two parts, when the second one builds on the first
//
//   node tooling/labs/kit.mjs           write every lab.html from its lab.src.html
//   node tooling/labs/kit.mjs --check   CI: fail when a lab.html is not what its source builds to

import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { portraits } from './cast.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..', '..');
const DIRS = ['content'];
const NOTE =
  '<!-- Built by tooling/labs/kit.mjs from lab.src.html and the lab kit: edit those. -->';

const EXTRAS = [
  'charts',
  'shapes',
  'ratios',
  'chances',
  'circles',
  'units',
  'pairs',
  'algebra',
  'intervals',
  'decimals',
  'sequences',
  'events',
  'bearings',
  'plane',
  'solids',
  'graphs',
  'equations',
  'places',
  'powers',
  'products',
  'changes',
  'angles',
  'surveys',
  'fractions',
  'curves',
  'proportions',
  'builds',
  'samples',
  'mixed',
  'figures',
  'patterns',
  'percents',
  'moves',
  'integers',
];
const PLAIN = '<!-- lab-kit: plain -->';
const WITH = /<!-- lab-kit: with ([a-z]+(?: [a-z]+)*) -->/;
const STORY = /<!-- lab-kit: story((?: [a-z]+)+) -->/;

/** The lab page with the kit put in place of its markers. */
export function buildLab(
  source,
  css,
  js,
  story = { css: '', js: '' },
  plain = { css: '', js: '' },
) {
  const told = STORY.exec(source);
  const quiet = source.includes(PLAIN);
  if (told && quiet) throw new Error('a lab is plain or tells a story, not both');
  // Drawings that a chapter needs: kit/<name>.css and kit/<name>.js, only for a plain lab.
  // Several names: a later part may use an earlier one (`with charts pairs`).
  const names = WITH.exec(source)?.[1].split(' ') ?? [];
  for (const name of names)
    if (!(quiet && plain.extras?.[name])) throw new Error(`no kit part ${name} here`);
  const more = {
    css: names.map((name) => plain.extras[name].css).join('\n'),
    js: names.map((name) => plain.extras[name].js).join('\n'),
  };
  const src = source.replace(STORY, '').replace(PLAIN, '').replace(WITH, '');
  if (STORY.test(src)) throw new Error('needs at most one <!-- lab-kit: story ... --> marker');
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
  const cast = told ? JSON.stringify(portraits(told[1].trim().split(' '))) : '';
  const allCss = told ? `${css}\n${story.css}` : quiet ? `${css}\n${plain.css}\n${more.css}` : css;
  // The portraits are drawings from this repository; "</" is written so that no tag can close.
  const allJs = told
    ? `${js}\nvar LabCast = ${cast.replaceAll('</', '<\\/')};\n${story.js}`
    : quiet
      ? `${js}\n${plain.js}\n${more.js}`
      : js;
  return src
    .replace(
      '<!-- lab-kit: css -->',
      () => `${NOTE}\n    <style>\n${indent(allCss, '      ')}\n    </style>`,
    )
    .replace('<!-- lab-kit: js -->', () => `<script>\n${indent(allJs, '      ')}\n    </script>`);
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
  const story = {
    css: readFileSync(join(HERE, 'kit', 'story.css'), 'utf8'),
    js: readFileSync(join(HERE, 'kit', 'story.js'), 'utf8'),
  };
  const plain = {
    css: readFileSync(join(HERE, 'kit', 'plain.css'), 'utf8'),
    js: readFileSync(join(HERE, 'kit', 'plain.js'), 'utf8'),
    extras: Object.fromEntries(
      EXTRAS.map((name) => [
        name,
        Object.fromEntries(
          ['css', 'js'].map((t) => [t, readFileSync(join(HERE, 'kit', `${name}.${t}`), 'utf8')]),
        ),
      ]),
    ),
  };
  const stale = [];
  const sources = DIRS.flatMap((d) => findSources(join(ROOT, d))).sort();
  for (const src of sources) {
    const target = join(dirname(src), 'lab.html');
    const built = await format(buildLab(readFileSync(src, 'utf8'), css, js, story, plain), target);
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
