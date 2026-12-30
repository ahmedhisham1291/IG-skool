// Lesson labs (docs/adr/0034): every content/<year>/<unit>/<lesson>/lab.html is checked and
// copied into three generated files, which are committed:
//   packages/shared/src/labs/slugs.generated.ts   the list of bundled lab slugs (the editor's picker)
//   apps/mobile/src/features/labs/model/pages.generated.ts   slug -> title and packed page
//                                                            (docs/adr/0152), bundled in the app
//   apps/web/src/features/labs/model/pages.generated.ts      slug -> page, served by /labs/<slug>
// A lab's slug is `y<year>-<lesson folder>`, such as y8-1-3-square-cube-roots.
//
//   node tooling/labs/labs.mjs           write the files (after adding or changing a lab)
//   node tooling/labs/labs.mjs --check   CI: fail when a lab breaks a rule or a file is stale

import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative, resolve, sep } from 'node:path';

import { pack } from '../../apps/mobile/scripts/pack.mjs';

export const LAB_MAX_BYTES = 300 * 1024;
const SLUG = /^y(?:7|8|9|10|11|12)-[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** What a lab may not contain: it runs offline, from the app, with only inline code. */
const RULES = [
  { re: /<script\b[^>]*\bsrc\s*=/i, why: 'a <script src>: scripts must be inline' },
  { re: /\beval\s*\(/, why: 'eval(' },
  {
    re: /\b(?:src|href|action|poster|srcset)\s*=\s*["']?\s*(?:https?:)?\/\//i,
    why: 'a link to the network in src or href',
  },
  { re: /\burl\(\s*["']?\s*(?:https?:)?\/\//i, why: 'a network url() in the styles' },
  { re: /\bfetch\s*\(\s*["'`]?\s*(?:https?:)?\/\//i, why: 'a fetch( to the network' },
  { re: /\bimport\s*(?:\(\s*)?["'`]\s*(?:https?:)?\/\//i, why: 'an import from the network' },
  { re: /@import\s+(?:url\()?\s*["']?\s*(?:https?:)?\/\//i, why: 'a CSS @import from the network' },
];

/** `location` itself, or as a property of the page's globals; never `pos.location`. */
const LOCATION = String.raw`(?:\b(?:window|self|top|parent|document|globalThis)\s*\.\s*|(?<![\w$.-]))location`;
const IN_CODE = 'in a script or an on...= handler (comments and strings in scripts are read too)';

/**
 * What the lab's code (its <script> contents and on...= handlers) may not do: a lab never leaves
 * its page, as the app refuses every navigation but a jump inside it, and never asks the network.
 */
const CODE_RULES = [
  {
    re: new RegExp(
      String.raw`${LOCATION}\s*(?:\.\s*(?:href|protocol|host|hostname|port|pathname|search)\s*)?=(?![=>])`,
    ),
    why: `an assignment to location ${IN_CODE}: a lab stays on its page; a variable of its own needs another name`,
  },
  {
    re: new RegExp(String.raw`${LOCATION}\s*\.\s*(?:assign|replace)\s*\(`),
    why: `location.assign( or location.replace( ${IN_CODE}: a lab stays on its page`,
  },
  {
    re: /\b(?:window|self|top|parent|globalThis)\s*\.\s*open\s*\(/,
    why: `window.open( ${IN_CODE}: a lab opens no windows`,
  },
  {
    re: /\bdocument\s*\.\s*write(?:ln)?\s*\(/,
    why: `document.write( ${IN_CODE}: build the page with DOM methods such as createElement`,
  },
  {
    re: /\b(?:XMLHttpRequest|WebSocket|EventSource|sendBeacon|RTCPeerConnection|importScripts|SharedWorker)\b|\bnew\s+Worker\s*\(|(?:\b(?:window|self|globalThis)\s*\.\s*|(?<![\w$.-]))fetch\s*\(/,
    why: `a network or worker API ${IN_CODE} (fetch, XMLHttpRequest, WebSocket, EventSource, sendBeacon, RTCPeerConnection, workers): a lab works offline`,
  },
];

/** What a tag of the lab's markup (outside scripts and HTML comments) may not carry. */
const LEAVES = 'a lab stays on its page; use a button with a handler in the script';
const TAG_RULES = [
  {
    tag: /^<meta\s/i,
    re: /\shttp-equiv\s*=\s*["']?refresh/i,
    why: 'a <meta http-equiv="refresh">: a lab stays on its page',
  },
  {
    re: /\s(?:href|action|formaction)\s*=\s*["']?\s*javascript:/i,
    why: `an href, action or formaction that starts with javascript: (${LEAVES})`,
  },
  {
    re: /\s(?:action|formaction)\s*=\s*["']?\s*data:/i,
    why: `an action or formaction that starts with data: (${LEAVES})`,
  },
  {
    // A picture as data (an SVG <image href="data:...">) is fine; a link to a data page is not.
    tag: /^<(?:a|area)\s/i,
    re: /\shref\s*=\s*["']?\s*data:/i,
    why: `a link whose href starts with data: (${LEAVES})`,
  },
];

/**
 * The lab split where code runs: the contents of its <script> elements and of its on...=
 * attributes, and the tags of the markup around them (outside scripts and HTML comments). A
 * plain scan, linear in the length of the page.
 */
export function labParts(html) {
  const lower = html.toLowerCase();
  const code = [];
  let markup = '';
  let at = 0;
  while (at < html.length) {
    const script = lower.indexOf('<script', at);
    const comment = lower.indexOf('<!--', at);
    if (script < 0 && comment < 0) {
      markup += html.slice(at);
      break;
    }
    if (comment >= 0 && (script < 0 || comment < script)) {
      markup += html.slice(at, comment);
      const end = lower.indexOf('-->', comment + 4);
      at = end < 0 ? html.length : end + 3;
      continue;
    }
    const open = lower.indexOf('>', script);
    if (open < 0) {
      markup += html.slice(at);
      break;
    }
    markup += html.slice(at, open + 1);
    const close = lower.indexOf('</script', open + 1);
    code.push(html.slice(open + 1, close < 0 ? html.length : close));
    at = close < 0 ? html.length : close;
  }
  const tags = markup.match(/<[a-z][^<>]*>/gi) ?? [];
  for (const tag of tags) {
    for (const handler of tag.matchAll(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s"'>]+)/gi)) {
      code.push(handler[1]);
    }
  }
  return { code: code.join('\n'), tags };
}

/**
 * The page must open with its doctype, `<html ...>` and `<head ...>`, with nothing but white
 * space between them: no comment, script or text before the head.
 */
const OPENING = /^\uFEFF?\s*<!doctype html\s*>\s*<html(?:\s[^<>]*)?>\s*<head(?:\s[^<>]*)?>/i;

/** The problems of one lab file, empty when it is fine. */
export function labProblems(html) {
  const problems = [];
  const bytes = Buffer.byteLength(html, 'utf8');
  if (bytes > LAB_MAX_BYTES) problems.push(`is ${bytes} bytes, over ${LAB_MAX_BYTES}`);
  if (!OPENING.test(html)) {
    problems.push(
      'does not open with <!doctype html>, <html ...> and <head>, with nothing but white space between them',
    );
  }
  for (const rule of RULES) if (rule.re.test(html)) problems.push(`has ${rule.why}`);
  const { code, tags } = labParts(html);
  for (const rule of CODE_RULES) if (rule.re.test(code)) problems.push(`has ${rule.why}`);
  for (const rule of TAG_RULES) {
    const hit = tags.some((tag) => (!rule.tag || rule.tag.test(tag)) && rule.re.test(tag));
    if (hit) problems.push(`has ${rule.why}`);
  }
  return problems;
}

/** `content/year-8/01-integers/1-3-square-cube-roots/lab.html` -> `y8-1-3-square-cube-roots`. */
export function labSlug(path) {
  const parts = path.split(/[\\/]/);
  const at = parts.lastIndexOf('content');
  const year = /^year-(\d{1,2})$/.exec(parts[at + 1] ?? '')?.[1];
  const lesson = parts[at + 3];
  if (at < 0 || !year || !lesson || parts.length !== at + 5) return null;
  const slug = `y${year}-${lesson}`;
  return SLUG.test(slug) ? slug : null;
}

function findLabs(dir) {
  const found = [];
  for (const name of readdirSync(dir).sort()) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) found.push(...findLabs(path));
    else if (name === 'lab.html') found.push(path);
  }
  return found;
}

/** Reads every lab under `root/content`; throws with every problem found. */
export function readLabs(root) {
  const labs = [];
  const errors = [];
  for (const path of findLabs(join(root, 'content'))) {
    const where = relative(root, path).split(sep).join('/');
    const slug = labSlug(where);
    const html = readFileSync(path, 'utf8');
    if (!slug) errors.push(`${where}: not at content/year-<n>/<unit>/<lesson>/lab.html`);
    else if (labs.some((lab) => lab.slug === slug)) errors.push(`${where}: slug ${slug} twice`);
    for (const problem of labProblems(html)) errors.push(`${where} ${problem}`);
    if (slug) labs.push({ slug, where, html });
  }
  if (errors.length > 0) throw new Error(`Lesson labs:\n  ${errors.join('\n  ')}`);
  return labs.sort((a, b) => (a.slug < b.slug ? -1 : 1));
}

const HEAD = '// Generated by tooling/labs/labs.mjs from content/**/lab.html. Do not edit.';

/** The Latin range of the fontsource files: other characters fall back to the system font. */
const LATIN =
  'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,' +
  'U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';

/**
 * Jost and Inter (Latin, variable weight) as data URIs, under the names the labs use. A lab runs
 * with no network, so the apps put this style in front of it (docs/DESIGN.md: Jost and Inter).
 */
export function readFontCss(root) {
  const require = createRequire(join(root, 'apps', 'web', 'package.json'));
  return [
    ['Jost', '@fontsource-variable/jost', 'jost'],
    ['Inter', '@fontsource-variable/inter', 'inter'],
  ]
    .map(([family, pkg, file]) => {
      const dir = dirname(require.resolve(`${pkg}/package.json`));
      const woff2 = readFileSync(join(dir, 'files', `${file}-latin-wght-normal.woff2`));
      return (
        `@font-face{font-family:'${family}';font-style:normal;font-display:block;` +
        `font-weight:100 900;src:url(data:font/woff2;base64,${woff2.toString('base64')}) ` +
        `format('woff2');unicode-range:${LATIN}}`
      );
    })
    .join('');
}

/** The page's own <title> as plain text, or null; the same rule as the web gallery's reader. */
function titleOf(html) {
  return /<title>([^<]{1,120})<\/title>/i.exec(html)?.[1]?.trim() || null;
}

/** The text of each generated file, by path relative to the repository root. */
export function renderFiles(labs, fontCss = '') {
  const slugs = [
    HEAD,
    `export const LAB_SLUGS: readonly string[] = ${JSON.stringify(labs.map((lab) => lab.slug))};`,
    '',
  ].join('\n');
  const pages = [
    HEAD,
    '// Each page is the lab file as written; the app and the web panel add their own policy.',
    '// The fonts of every lab, once: the apps put them in front of the page (withLabFonts).',
    `export const LAB_FONT_CSS = ${JSON.stringify(fontCss)};`,
    'export const LAB_PAGES: Readonly<Record<string, string>> = {',
    ...labs.map(
      (lab) => `  // ${lab.where}\n  ${JSON.stringify(lab.slug)}: ${JSON.stringify(lab.html)},`,
    ),
    '};',
    '',
  ].join('\n');
  const packed = [
    HEAD,
    '// Each page is the lab file as written, packed (src/lib/packed.ts); the app adds its own policy.',
    '// The fonts of every lab, once: the app puts them in front of the page (withLabFonts).',
    `export const LAB_FONT_CSS = ${JSON.stringify(fontCss)};`,
    'export const LAB_PAGES: Readonly<Record<string, { title: string | null; packed: string }>> = {',
    ...labs.map((lab) => {
      const entry = { title: titleOf(lab.html), packed: pack(lab.html) };
      return `  // ${lab.where}\n  ${JSON.stringify(lab.slug)}: ${JSON.stringify(entry)},`;
    }),
    '};',
    '',
  ].join('\n');
  return {
    'packages/shared/src/labs/slugs.generated.ts': slugs,
    'apps/mobile/src/features/labs/model/pages.generated.ts': packed,
    'apps/web/src/features/labs/model/pages.generated.ts': pages,
  };
}

function main() {
  const root = resolve(import.meta.dirname, '..', '..');
  const check = process.argv.includes('--check');
  const files = renderFiles(readLabs(root), readFontCss(root));
  const stale = [];
  for (const [path, text] of Object.entries(files)) {
    const full = join(root, path);
    let current = null;
    try {
      current = readFileSync(full, 'utf8');
    } catch {
      current = null;
    }
    if (current === text) continue;
    if (check) stale.push(path);
    else writeFileSync(full, text);
  }
  if (stale.length > 0) {
    console.error(`Out of date: ${stale.join(', ')}. Run: node tooling/labs/labs.mjs`);
    process.exit(1);
  }
  console.log(
    `Lesson labs: ${Object.keys(files).length} files ${check ? 'up to date' : 'written'}.`,
  );
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) main();
