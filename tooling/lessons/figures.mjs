// Draws every figure of a pack as a phone does (312 wide), on one sheet, to look at before the push:
//   node tooling/lessons/figures.mjs <pack.json> <out.png> [sheet height]
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
const [, , pack, out, height] = process.argv;
const R = new URL('../..', import.meta.url).pathname;
const { figureSchema } = await import(`${R}packages/shared/src/figures/schema/index.ts`);
const { compileFigure, repeatable } = await import(
  `${R}packages/shared/src/figures/compile/index.ts`
);
const { fitFigure } = await import(`${R}packages/shared/src/figures/layout.ts`);
const C = {
  ink: '#0f2542',
  muted: '#51607a',
  grid: '#dce2ea',
  axis: '#8a96a8',
  accent: '#8a6a24',
  second: '#1c6fb7',
  paper: '#fff',
  fill1: '#cde4f5',
  fill2: '#f6e3ae',
  fill3: '#cde8d4',
  fill4: '#eee',
  fill5: '#ddd',
  none: 'none',
};
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const svg = (s) =>
  `<svg width="${s.width}" height="${s.height}" viewBox="0 ${s.top} ${s.width} ${s.height}">` +
  s.items
    .map((i) =>
      i.t === 'text'
        ? `<text x="${i.x}" y="${i.y + i.size * 0.35}" font-size="${i.size}" text-anchor="${i.anchor}" fill="${C[i.tone]}" font-family="Inter,sans-serif" ${i.halo ? 'stroke="#fff" stroke-width="4" paint-order="stroke"' : ''} ${i.turn ? `transform="rotate(${i.turn} ${i.x} ${i.y})"` : ''}>${esc(i.text)}</text>`
        : i.t === 'disc'
          ? `<circle cx="${i.x}" cy="${i.y}" r="${i.r}" stroke-width="${i.w}" fill="${C[i.fill]}" stroke="${C[i.stroke]}"/>`
          : `<path d="${i.d}" stroke-width="${i.w}" ${i.dash ? `stroke-dasharray="${i.dash}"` : ''} fill="${C[i.fill]}" stroke="${C[i.stroke]}"/>`,
    )
    .join('') +
  '</svg>';
let h =
  '<body style="margin:8px;font:13px sans-serif;display:grid;grid-template-columns:repeat(4,330px);gap:10px">';
for (const q of JSON.parse(readFileSync(pack, 'utf8')).questions) {
  if (!q.figure) continue;
  let d;
  try {
    d = compileFigure(figureSchema.parse(q.figure), repeatable());
    d = d.drawn ?? d.figure ?? d;
  } catch (e) {
    h += `<div>${q.ref} ERROR ${esc(e.message)}</div>`;
    continue;
  }
  const f = fitFigure(d, 312, 1);
  h += `<div style="border:1px solid #ccc;padding:6px"><b>${q.ref}</b> ${esc(q.stem_md.replace(/\$/g, ''))}<br>${f.panels.map((p) => svg(p.scene)).join('')}</div>`;
}
const work = mkdtempSync(join(tmpdir(), 'ig-lessons-'));
try {
  const html = join(work, 'figures.html');
  writeFileSync(html, h);
  execFileSync(
    process.env.CHROMIUM_PATH ?? '/usr/bin/google-chrome',
    [
      '--headless',
      '--no-sandbox',
      '--hide-scrollbars',
      '--window-size=1390,' + (height ?? 1900),
      '--screenshot=' + out,
      `file://${html}`,
    ],
    { stdio: 'ignore' },
  );
} finally {
  rmSync(work, { recursive: true });
}
