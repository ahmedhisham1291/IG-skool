import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { deflateSync, crc32 } from 'node:zlib';

import {
  diagramProblems,
  MAX_IMAGE_ALT,
  IMAGE_MAX_BYTES,
  notesProblems,
  pngInfo,
  sha256,
  svgSize,
  withSourceHash,
} from './diagrams.mjs';

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
}

/** A tiny white PNG of the given size. */
function png(width, height) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr.set([8, 2, 0, 0, 0], 8);
  const row = Buffer.concat([Buffer.from([0]), Buffer.alloc(width * 3, 255)]);
  const raw = Buffer.concat(Array.from({ length: height }, () => row));
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const svg = Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" width="4" height="3"><rect/></svg>',
);

test('the limits match packages/shared', () => {
  const shared = readFileSync(
    new URL('../../packages/shared/src/images.ts', import.meta.url),
    'utf8',
  );
  assert.match(shared, new RegExp(`MAX_IMAGE_ALT = ${MAX_IMAGE_ALT};`));
  assert.match(shared, /IMAGE_MAX_BYTES = 2 \* 1024 \* 1024;/);
  assert.equal(IMAGE_MAX_BYTES, 2 * 1024 * 1024);
});

test('svgSize reads the root element', () => {
  assert.deepEqual(svgSize(svg.toString()), { width: 4, height: 3 });
  assert.equal(svgSize('<svg viewBox="0 0 4 3"></svg>'), null);
});

test('a PNG drawn from the current SVG at twice its size is up to date', () => {
  const stamped = withSourceHash(png(8, 6), sha256(svg));
  assert.deepEqual(diagramProblems(svg, stamped), []);
  assert.equal(pngInfo(stamped).text['ig-skool-source'], `sha256:${sha256(svg)}`);
  // Stamping again keeps one chunk.
  const again = withSourceHash(stamped, 'abc');
  assert.equal(pngInfo(again).text['ig-skool-source'], 'sha256:abc');
  assert.equal(again.length, stamped.length - 61);
});

test('a stale, missing, wrong-size or non-PNG picture is reported', () => {
  assert.match(diagramProblems(svg, null)[0], /has no PNG/);
  assert.match(
    diagramProblems(svg, Buffer.from('not a png at all, just some text'))[0],
    /not a PNG/,
  );
  const old = withSourceHash(png(8, 6), sha256(Buffer.from('older drawing')));
  assert.match(diagramProblems(svg, old).join(), /older than its SVG/);
  const small = withSourceHash(png(4, 3), sha256(svg));
  assert.match(diagramProblems(svg, small).join(), /not 2 times the SVG/);
});

test('notes link existing PNGs with a short alt text, each on its own line', () => {
  const exists = (p) => p === 'diagrams/a.png';
  assert.deepEqual(notesProblems('Text\n\n![A tree](diagrams/a.png)\n', exists), []);
  assert.match(notesProblems('![A tree](diagrams/a.svg)', exists).join(), /must be diagrams/);
  assert.match(notesProblems('![A tree](diagrams/b.png)', exists).join(), /no such file/);
  assert.match(notesProblems('![](diagrams/a.png)', exists).join(), /no alt text/);
  const long = 'x'.repeat(MAX_IMAGE_ALT + 1);
  assert.match(notesProblems(`![${long}](diagrams/a.png)`, exists).join(), /over 200/);
  assert.deepEqual(notesProblems(`![${'x'.repeat(MAX_IMAGE_ALT)}](diagrams/a.png)`, exists), []);
  assert.match(
    notesProblems('See ![A tree](diagrams/a.png) here', exists).join(),
    /line of its own/,
  );
  assert.match(notesProblems('![A](../secret.png)', exists).join(), /must be diagrams/);
});
