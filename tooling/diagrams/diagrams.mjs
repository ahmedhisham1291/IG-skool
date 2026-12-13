// Lesson diagrams (W45, docs/LESSON_PACK.md, "Pictures"). In a lesson folder,
// `diagrams/<name>.svg` is the source and `diagrams/<name>.png` is what travels with pack.json:
// the picture bucket takes PNG, JPEG and WebP only. Each PNG is drawn at twice the SVG's size on
// white, and carries the SHA-256 of its SVG in a tEXt chunk, so a stale PNG is found without a
// browser.
//
//   node tooling/diagrams/diagrams.mjs          draw the PNGs whose SVG changed (Playwright's Chromium)
//   node tooling/diagrams/diagrams.mjs --all    draw every PNG again
//   node tooling/diagrams/diagrams.mjs --check  CI: every PNG is up to date, and every picture link
//                                               in a pack's notes is `diagrams/<file>.png` on a line
//                                               of its own, to an existing PNG, with a short alt text

import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { crc32 } from 'node:zlib';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../..');
const CONTENT = join(ROOT, 'content');

/** The same limits as packages/shared/src/images.ts (IMAGE_MAX_BYTES, MAX_IMAGE_ALT). */
export const IMAGE_MAX_BYTES = 2 * 1024 * 1024;
export const MAX_IMAGE_ALT = 200;
export const SCALE = 2;
const KEYWORD = 'ig-skool-source';

/** A file's bytes, or null when there is no such file: one read, no separate existence check. */
function readIfAny(path) {
  try {
    return readFileSync(path);
  } catch (error) {
    if (error?.code === 'ENOENT') return null;
    throw error;
  }
}

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

export const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

/** Width, height and tEXt entries of a PNG, or null when the bytes are not a PNG. */
export function pngInfo(png) {
  if (png.length < 33 || !png.subarray(0, 8).equals(PNG_SIGNATURE)) return null;
  const text = {};
  let width = 0;
  let height = 0;
  for (let at = 8; at + 12 <= png.length;) {
    const length = png.readUInt32BE(at);
    const type = png.toString('latin1', at + 4, at + 8);
    const data = png.subarray(at + 8, at + 8 + length);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
    } else if (type === 'tEXt') {
      const zero = data.indexOf(0);
      if (zero > 0) text[data.toString('latin1', 0, zero)] = data.toString('latin1', zero + 1);
    } else if (type === 'IEND') break;
    at += 12 + length;
  }
  return { width, height, text };
}

/** The PNG with the source hash as a tEXt chunk right after IHDR (any older one dropped). */
export function withSourceHash(png, hash) {
  const chunks = [];
  for (let at = 8; at + 12 <= png.length;) {
    const length = png.readUInt32BE(at);
    const end = at + 12 + length;
    const chunk = png.subarray(at, end);
    const isOurs =
      png.toString('latin1', at + 4, at + 8) === 'tEXt' &&
      png.toString('latin1', at + 8, at + 8 + KEYWORD.length + 1) === `${KEYWORD}\0`;
    if (!isOurs) chunks.push(chunk);
    at = end;
  }
  const body = Buffer.concat([
    Buffer.from('tEXt', 'latin1'),
    Buffer.from(`${KEYWORD}\0sha256:${hash}`, 'latin1'),
  ]);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(body.length - 4);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  const text = Buffer.concat([length, body, crc]);
  return Buffer.concat([PNG_SIGNATURE, chunks[0], text, ...chunks.slice(1)]);
}

/** The width and height of an SVG's root element. */
export function svgSize(svg) {
  const root = /<svg\b[^>]*>/.exec(svg)?.[0] ?? '';
  const width = Number(/\swidth="(\d+(?:\.\d+)?)"/.exec(root)?.[1]);
  const height = Number(/\sheight="(\d+(?:\.\d+)?)"/.exec(root)?.[1]);
  return width > 0 && height > 0 ? { width, height } : null;
}

/** The problems of one diagram's PNG against its SVG, empty when it is up to date. */
export function diagramProblems(svg, png) {
  const size = svgSize(svg.toString('utf8'));
  if (!size) return ['the SVG has no width and height on its root element'];
  if (!png) return ['has no PNG: run node tooling/diagrams/diagrams.mjs'];
  const info = pngInfo(png);
  if (!info) return ['the PNG is not a PNG'];
  const problems = [];
  if (png.length > IMAGE_MAX_BYTES)
    problems.push(`the PNG is ${png.length} bytes, over ${IMAGE_MAX_BYTES}`);
  if (
    info.width !== Math.round(size.width * SCALE) ||
    info.height !== Math.round(size.height * SCALE)
  ) {
    problems.push(`the PNG is ${info.width} by ${info.height}, not ${SCALE} times the SVG`);
  }
  if (info.text[KEYWORD] !== `sha256:${sha256(svg)}`) {
    problems.push('the PNG is older than its SVG: run node tooling/diagrams/diagrams.mjs');
  }
  return problems;
}

const LINK = /!\[([^\]\n]*)\]\(([^)\n]*)\)/g;
const PACK_PICTURE = /^diagrams\/[a-z0-9][a-z0-9-]{0,79}\.png$/;

/** The problems of the picture links in a pack's notes; `exists(path)` looks in the lesson folder. */
export function notesProblems(notes, exists) {
  const problems = [];
  const lines = notes.replace(/\r\n?/g, '\n').split('\n');
  for (const line of lines) {
    for (const match of line.matchAll(LINK)) {
      const [whole, alt, target] = match;
      const where = `link to ${target}`;
      if (!PACK_PICTURE.test(target)) problems.push(`${where}: must be diagrams/<file>.png`);
      else if (!exists(target)) problems.push(`${where}: no such file`);
      if (alt.trim() === '') problems.push(`${where}: has no alt text`);
      if (alt.length > MAX_IMAGE_ALT) {
        problems.push(`${where}: alt text is ${alt.length} characters, over ${MAX_IMAGE_ALT}`);
      }
      if (line.trim() !== whole) problems.push(`${where}: must be on a line of its own`);
    }
  }
  return problems;
}

function walk(dir, found = []) {
  const entries = readdirSync(dir, { withFileTypes: true });
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path, found);
    else if (entry.isFile()) found.push(path);
  }
  return found;
}

const show = (path) => relative(ROOT, path).split(sep).join('/');

function diagramFiles() {
  return walk(CONTENT).filter((p) => p.endsWith('.svg') && p.split(sep).at(-2) === 'diagrams');
}

function check() {
  const problems = [];
  const files = walk(CONTENT);
  for (const svgPath of diagramFiles()) {
    const pngPath = svgPath.replace(/\.svg$/, '.png');
    const png = readIfAny(pngPath);
    for (const p of diagramProblems(readFileSync(svgPath), png))
      problems.push(`${show(svgPath)}: ${p}`);
  }
  for (const pngPath of files.filter(
    (p) => p.endsWith('.png') && p.split(sep).at(-2) === 'diagrams',
  )) {
    if (!existsSync(pngPath.replace(/\.png$/, '.svg')))
      problems.push(`${show(pngPath)}: has no SVG source`);
  }
  for (const packPath of files.filter((p) => p.endsWith(`${sep}pack.json`))) {
    const notes = JSON.parse(readFileSync(packPath, 'utf8'))?.lesson?.notes_md ?? '';
    const folder = dirname(packPath);
    for (const p of notesProblems(notes, (target) => existsSync(join(folder, target)))) {
      problems.push(`${show(packPath)}: ${p}`);
    }
  }
  return problems;
}

async function fontFaces() {
  const require = createRequire(import.meta.url);
  const dir = dirname(require.resolve('@fontsource-variable/inter/index.css'));
  const css = readFileSync(join(dir, 'index.css'), 'utf8');
  return css
    .replaceAll("'Inter Variable'", "'Inter'")
    .replaceAll('font-display: swap', 'font-display: block')
    .replace(/url\(\.\/(files\/[^)]+\.woff2)\)/g, (_m, file) => {
      const data = readFileSync(join(dir, file)).toString('base64');
      return `url(data:font/woff2;base64,${data})`;
    });
}

async function render(all) {
  const { chromium } = await import('playwright');
  const browser = await chromium.launch(
    process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
  );
  const faces = await fontFaces();
  let drawn = 0;
  try {
    for (const svgPath of diagramFiles()) {
      const pngPath = svgPath.replace(/\.svg$/, '.png');
      const svg = readFileSync(svgPath);
      const old = readIfAny(pngPath);
      if (!all && diagramProblems(svg, old).length === 0) continue;
      const size = svgSize(svg.toString('utf8'));
      if (!size) throw new Error(`${show(svgPath)}: the SVG has no width and height`);
      const page = await browser.newPage({ viewport: size, deviceScaleFactor: SCALE });
      // The SVG is drawn inline with the bundled Inter; nothing is fetched.
      await page.route('**/*', (r) => r.abort());
      await page.setContent(
        `<!doctype html><html><head><style>${faces}html,body{margin:0;background:#fff}svg{display:block}</style></head><body>${svg.toString('utf8')}</body></html>`,
      );
      await page.evaluate(async () => {
        await Promise.all(
          ['400 20px Inter', '500 20px Inter', '600 20px Inter'].map((f) => document.fonts.load(f)),
        );
        await document.fonts.ready;
      });
      const shot = await page.screenshot({ type: 'png', clip: { x: 0, y: 0, ...size } });
      await page.close();
      writeFileSync(pngPath, withSourceHash(shot, sha256(svg)));
      drawn += 1;
      console.log(`drew ${show(pngPath)}`);
    }
  } finally {
    await browser.close();
  }
  console.log(`${drawn} diagram(s) drawn`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--check')) {
    const problems = check();
    for (const p of problems) console.error(p);
    if (problems.length > 0) {
      console.error(`${problems.length} problem(s) with lesson diagrams`);
      process.exit(1);
    }
    console.log('lesson diagrams: every PNG is up to date and every notes picture link is fine');
  } else {
    await render(process.argv.includes('--all'));
  }
}
