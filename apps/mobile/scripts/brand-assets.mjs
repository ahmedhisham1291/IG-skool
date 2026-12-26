// Draws the app icon and splash from the arc mark (docs/DESIGN.md, "The signature: the arc"):
// a brass arc at three quarters on a fine track, starting at 12 o'clock, with a dot at its end,
// and faint construction lines on ink. Writes SVG sources and PNGs to assets/images, and the two
// pictures Google Play asks for beside the screenshots to docs/store/graphics.
// Run with `pnpm --filter @ig-skool/mobile brand-assets`; needs rsvg-convert (librsvg:
// `brew install librsvg` on a Mac, `apt install librsvg2-bin` on Linux).

import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT = join(import.meta.dirname, '..', 'assets', 'images');
const STORE_OUT = join(import.meta.dirname, '..', '..', '..', 'docs', 'store', 'graphics');
const INK = '#0F2542';
const BRASS = '#C9A35B';
const SIZE = 1024;
const C = SIZE / 2;

/** The mark centred on a 1024 canvas; `r` is the arc's radius, the strokes scale with it. */
function mark({ r, arc, track, dot, guides }) {
  const stroke = r * 0.16;
  const endX = C - r; // three quarters clockwise from 12 o'clock ends at 9 o'clock
  const circ = 2 * Math.PI * r;
  const lines = guides
    ? `<g stroke="${guides}" stroke-width="${r * 0.02}" fill="none">
        <circle cx="${C}" cy="${C}" r="${r * 1.38}"/>
        <line x1="${endX}" y1="${C - r * 1.6}" x2="${endX}" y2="${C + r * 1.6}"/>
        <line x1="${C - r * 1.6}" y1="${C - r}" x2="${C + r * 1.6}" y2="${C - r}"/>
      </g>`
    : '';
  const trackCircle = track
    ? `<circle cx="${C}" cy="${C}" r="${r}" fill="none" stroke="${track}" stroke-width="${r * 0.035}"/>`
    : '';
  return `${lines}${trackCircle}
    <circle cx="${C}" cy="${C}" r="${r}" fill="none" stroke="${arc}" stroke-width="${stroke}"
      stroke-linecap="round" stroke-dasharray="${circ * 0.75} ${circ}"
      transform="rotate(-90 ${C} ${C})"/>
    <circle cx="${endX}" cy="${C}" r="${stroke * 0.95}" fill="${dot}"/>`;
}

const svg = (body, background) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}">${
    background ? `<rect width="${SIZE}" height="${SIZE}" fill="${background}"/>` : ''
  }${body}</svg>\n`;

const faint = 'rgba(255,255,255,0.06)';
const trackOnInk = 'rgba(255,255,255,0.22)';

const files = {
  // iOS and the stores: opaque, full square, the system rounds the corners.
  icon: svg(mark({ r: 300, arc: BRASS, track: trackOnInk, dot: BRASS, guides: faint }), INK),
  // Android adaptive foreground: transparent, inside the 66% safe zone; background colour is ink.
  'adaptive-icon': svg(mark({ r: 210, arc: BRASS, track: trackOnInk, dot: BRASS })),
  // Android 13 themed icon: one colour, the system tints it.
  'adaptive-monochrome': svg(mark({ r: 210, arc: '#FFFFFF', dot: '#FFFFFF' })),
  // Splash: transparent mark on the ink background set in app.config.ts.
  'splash-icon': svg(mark({ r: 360, arc: BRASS, track: trackOnInk, dot: BRASS })),
};

mkdirSync(OUT, { recursive: true });
for (const [name, source] of Object.entries(files)) {
  const svgPath = join(OUT, `${name}.svg`);
  writeFileSync(svgPath, source);
  execFileSync('rsvg-convert', [
    '-w',
    String(SIZE),
    '-h',
    String(SIZE),
    '-o',
    join(OUT, `${name}.png`),
    svgPath,
  ]);
}

// Google Play: the feature graphic (1024 by 500, opaque, no words, so a new name never dates it)
// and the 512 by 512 store icon (the kept file has an alpha channel, the 32-bit PNG Google names).
const FEATURE = { width: 1024, height: 500 };
const featureGraphic = `<svg xmlns="http://www.w3.org/2000/svg" width="${FEATURE.width}" height="${FEATURE.height}" viewBox="0 ${C - FEATURE.height / 2} ${FEATURE.width} ${FEATURE.height}"><rect y="${C - FEATURE.height / 2}" width="${FEATURE.width}" height="${FEATURE.height}" fill="${INK}"/>${mark({ r: 150, arc: BRASS, track: trackOnInk, dot: BRASS, guides: faint })}</svg>\n`;
mkdirSync(STORE_OUT, { recursive: true });
const png = (name, width, height, input) =>
  execFileSync(
    'rsvg-convert',
    ['-w', String(width), '-h', String(height), '-o', join(STORE_OUT, name)],
    { input },
  );
png('play-feature-graphic.png', FEATURE.width, FEATURE.height, featureGraphic);
png('play-icon-512.png', 512, 512, files.icon);
console.log(`Wrote ${Object.keys(files).length} icons to ${OUT}`);
