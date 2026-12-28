// Draws the two character sheets of docs/lesson-rules/cast/ from the shared cast
// (tooling/rich-video/cast), after a change of the cast:
//   node tooling/lessons/cast-sheet.mjs        writes cast.png and poses.png beside their pages
// Then make the committed pictures: ffmpeg -y -i cast.png -vf scale=1600:-1 -q:v 3 cast.jpg (and poses).
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = new URL('../..', import.meta.url).pathname;
const cast = join(root, 'tooling/rich-video/cast');
const out = join(root, 'docs/lesson-rules/cast');
const require = createRequire(join(root, 'tooling/rich-video/package.json'));
const kids = [...readFileSync(join(cast, 'roster.js'), 'utf8').matchAll(/^ {4}'(\w+)',$/gm)];
const files = [
  ...['rig', 'hair', 'hair-extra', 'face', 'head', 'props', 'library', 'cast', 'motion'],
  ...kids.map(([, id]) => `characters/${id}`),
  'roster',
];
const code = files.map((f) => readFileSync(join(cast, `${f}.js`), 'utf8')).join('\n');
const fonts = ['Jost', 'Inter'].map((name) => {
  const id = name.toLowerCase();
  const file = require.resolve(`@fontsource-variable/${id}/files/${id}-latin-wght-normal.woff2`);
  return `@font-face{font-family:${name};font-weight:100 900;src:url(file://${file})}`;
});
const work = mkdtempSync(join(tmpdir(), 'ig-lessons-'));
try {
  for (const [page, height] of [
    ['sheet', 6670],
    ['poses', 2360],
  ]) {
    const html = join(work, `${page}.html`);
    const body = '<body style="margin:0"><svg id="v"></svg>';
    const script = `${code}\n${readFileSync(join(out, `${page}.js`), 'utf8')}`;
    writeFileSync(
      html,
      `<!doctype html><meta charset="utf-8"><style>${fonts.join('')}</style>${body}<script>${script}</script>`,
    );
    const png = join(out, page === 'sheet' ? 'cast.png' : 'poses.png');
    execFileSync(process.env.CHROMIUM_PATH ?? '/usr/bin/google-chrome', [
      ...['--headless', '--no-sandbox', '--hide-scrollbars', '--allow-file-access-from-files'],
      ...[`--window-size=3200,${height}`, '--virtual-time-budget=4000', `--screenshot=${png}`],
      `file://${html}`,
    ]);
    console.log(png);
  }
} finally {
  rmSync(work, { recursive: true });
}
