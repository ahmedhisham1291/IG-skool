// Builds the capture page: one self-contained HTML document with the fonts, KaTeX and the
// runtime inlined, so that nothing is fetched while frames are captured.
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { saidAt, timeMap } from './timing.mjs';

const require = createRequire(import.meta.url);
const here = path.dirname(new URL(import.meta.url).pathname);
const dataUri = async (file) =>
  `data:font/woff2;base64,${(await readFile(file)).toString('base64')}`;

async function fontFaces() {
  const faces = [];
  for (const [family, pkg, file] of [
    ['Jost', '@fontsource-variable/jost', 'jost'],
    ['Inter', '@fontsource-variable/inter', 'inter'],
  ]) {
    const dir = path.join(path.dirname(require.resolve(`${pkg}/package.json`)), 'files');
    for (const subset of ['latin', 'latin-ext']) {
      const src = await dataUri(path.join(dir, `${file}-${subset}-wght-normal.woff2`));
      faces.push(
        `@font-face{font-family:'${family}';font-style:normal;font-weight:100 900;font-display:block;src:url(${src}) format('woff2');}`,
      );
    }
  }
  return faces.join('\n');
}

async function katexCss() {
  const dist = path.join(path.dirname(require.resolve('katex/package.json')), 'dist');
  const css = await readFile(path.join(dist, 'katex.min.css'), 'utf8');
  const files = [...new Set([...css.matchAll(/url\(fonts\/([^)]+\.woff2)\)/g)].map((m) => m[1]))];
  const uris = Object.fromEntries(
    await Promise.all(files.map(async (f) => [f, await dataUri(path.join(dist, 'fonts', f))])),
  );
  // Keep only the woff2 source of each face, inlined.
  return css.replace(
    /src:url\(fonts\/([^)]+\.woff2)\) format\("woff2"\)[^;}]*/g,
    (_, f) => `src:url(${uris[f]}) format("woff2")`,
  );
}

export const STAGE_SCALE = 0.9;

export async function buildPage(sceneSource) {
  const dist = path.join(path.dirname(require.resolve('katex/package.json')), 'dist');
  const katexJs = await readFile(path.join(dist, 'katex.min.js'), 'utf8');
  const runtime = await Promise.all(
    ['runtime.js', 'builder.js', 'shapes.js', 'cover.js', 'layout.js'].map((f) =>
      readFile(path.join(here, f), 'utf8'),
    ),
  );
  const style = await readFile(path.join(here, 'page.css'), 'utf8');
  const s = STAGE_SCALE;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
${await fontFaces()}
${await katexCss()}
${style}
#stage{transform:translateX(${(1920 * (1 - s)) / 2}px) scale(${s});}
#caption{top:${1080 * s}px;height:${1080 * (1 - s)}px;}
</style></head><body><div id="stage"></div><div id="caption"></div>
<script>${katexJs}</script>
<script>window.__timeMap = ${timeMap.toString()}; window.__saidAt = ${saidAt.toString()};</script>
${runtime.map((r) => `<script>${r}</script>`).join('\n')}
<script>${sceneSource}</script>
</body></html>`;
}
