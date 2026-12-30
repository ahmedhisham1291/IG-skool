// Makes every icon file from the brand mark (docs/DESIGN.md, "The mark"). Three pictures are the
// 3D originals and are kept as they are: icon.png (opaque), icon-dark.png (the mark alone, see-through)
// and icon-tinted.png (greys), all in assets/images. From them and from the flat shapes of
// packages/shared this writes the Android icons, the splash, the website's favicon and the two
// pictures Google Play asks for beside the screenshots (docs/store/graphics).
// Run with `pnpm --filter @ig-skool/mobile brand-assets`; needs rsvg-convert (librsvg:
// `brew install librsvg` on a Mac, `apt install librsvg2-bin` on Linux).

import { Buffer } from 'node:buffer';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { BRAND_MARK } from '@ig-skool/shared';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const IMAGES = join(ROOT, 'apps', 'mobile', 'assets', 'images');
const STORE = join(ROOT, 'docs', 'store', 'graphics');
const FAVICON = join(ROOT, 'apps', 'web', 'src', 'app', 'favicon.ico');
const INK = '#0F2542';
const ICON_GROUND = '#011338'; // as in app.config.ts
const BRASS = '#C9A35B';
const FACET = '#FAF4E6';
const WHITE = '#FFFFFF';

const svg = (width, height, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>`;
const ground = (width, height, fill, radius = 0) =>
  `<rect width="${width}" height="${height}" rx="${radius}" fill="${fill}"/>`;

/** One of the 3D originals, `size` wide, centred on the canvas. */
function picture(name, size, width, height) {
  const data = readFileSync(join(IMAGES, name)).toString('base64');
  return `<image x="${(width - size) / 2}" y="${(height - size) / 2}" width="${size}" height="${size}" xlink:href="data:image/png;base64,${data}"/>`;
}

/** The flat mark, `size` wide, centred on a square canvas. */
function flat(size, canvas, { blade, facet, orbit, pearl }) {
  const at = (canvas - size) / 2;
  const { cx, cy, r } = BRAND_MARK.pearl;
  return `<g transform="translate(${at} ${at}) scale(${size / 100})">
    <path d="${BRAND_MARK.blade}" fill="${blade}"/><path d="${BRAND_MARK.facet}" fill="${facet}"/>
    <path d="${BRAND_MARK.orbit}" fill="${orbit}"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="${pearl}"/></g>`;
}

const png = (width, height, source) =>
  execFileSync('rsvg-convert', ['--unlimited', '-w', String(width), '-h', String(height)], {
    input: source,
    maxBuffer: 64 * 1024 * 1024,
  });

/** An .ico file that holds one PNG per size. */
function ico(sizes, draw) {
  const images = sizes.map((size) => png(size, size, draw));
  const head = Buffer.alloc(6 + 16 * sizes.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(sizes.length, 4);
  let offset = head.length;
  sizes.forEach((size, i) => {
    const entry = 6 + 16 * i;
    head.writeUInt8(size, entry);
    head.writeUInt8(size, entry + 1);
    head.writeUInt16LE(1, entry + 4);
    head.writeUInt16LE(32, entry + 6);
    head.writeUInt32LE(images[i].length, entry + 8);
    head.writeUInt32LE(offset, entry + 12);
    offset += images[i].length;
  });
  return Buffer.concat([head, ...images]);
}

const S = 1024;
const onInk = { blade: BRASS, facet: FACET, orbit: BRASS, pearl: WHITE };
const white = { blade: WHITE, facet: WHITE, orbit: WHITE, pearl: WHITE };

const files = {
  // Android adaptive foreground: see-through, inside the 66% safe zone; app.config.ts sets the ground.
  'adaptive-icon.png': svg(S, S, picture('icon-dark.png', 640, S, S)),
  // Android 13 themed icon: one colour, the system tints it.
  'adaptive-monochrome.png': svg(S, S, flat(540, S, white)),
  // Splash: the mark alone on the ink background set in app.config.ts.
  'splash-icon.png': svg(S, S, picture('icon-dark.png', S, S, S)),
};
for (const [name, source] of Object.entries(files)) {
  writeFileSync(join(IMAGES, name), png(S, S, source));
}

// The website's icon: the flat mark, which stays clear at 16 pixels.
const favicon = svg(64, 64, ground(64, 64, INK, 12) + flat(58, 64, onInk));
writeFileSync(FAVICON, ico([16, 32, 48], favicon));

// Google Play: the feature graphic (1024 by 500, opaque, no words, so a new name never dates it)
// and the 512 by 512 store icon (Google names a 32-bit PNG: give the kept file an alpha channel).
mkdirSync(STORE, { recursive: true });
const feature = ground(1024, 500, ICON_GROUND) + picture('icon-dark.png', 480, 1024, 500);
writeFileSync(join(STORE, 'play-feature-graphic.png'), png(1024, 500, svg(1024, 500, feature)));
writeFileSync(
  join(STORE, 'play-icon-512.png'),
  png(512, 512, svg(512, 512, picture('icon.png', 512, 512, 512))),
);
console.log('Wrote the Android icons, the splash, the favicon and the Google Play pictures');
