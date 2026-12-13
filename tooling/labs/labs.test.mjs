import assert from 'node:assert/strict';
import { test } from 'node:test';

import { LAB_MAX_BYTES, labProblems, labSlug, renderFiles } from './labs.mjs';

const ok =
  '<!doctype html><html><head><style>p{color:red}</style></head><body><script>1</script></body></html>';

test('a self-contained page passes', () => {
  assert.deepEqual(labProblems(ok), []);
  // An SVG namespace is a name, not a request.
  assert.deepEqual(
    labProblems(`<script>document.createElementNS('http://www.w3.org/2000/svg','g')</script>`),
    [],
  );
});

test('network links, outside scripts, eval and size are refused', () => {
  const bad = [
    '<script src="lab.js"></script>',
    '<img src="https://example.com/a.png">',
    "<a href='http://example.com'>x</a>",
    '<a href=//example.com>x</a>',
    "<style>body{background:url('https://example.com/a.png')}</style>",
    '<style>@import "https://example.com/a.css";</style>',
    "<script>fetch('https://example.com/x')</script>",
    "<script>import('https://example.com/m.js')</script>",
    '<script>eval("1")</script>',
    'x'.repeat(LAB_MAX_BYTES + 1),
  ];
  for (const html of bad) assert.equal(labProblems(html).length > 0, true, html.slice(0, 60));
});

test('the slug is the year and the lesson folder', () => {
  assert.equal(
    labSlug('content/year-8/01-integers/1-3-square-cube-roots/lab.html'),
    'y8-1-3-square-cube-roots',
  );
  assert.equal(labSlug('content/year-12/05-x/2-1-limits/lab.html'), 'y12-2-1-limits');
  assert.equal(labSlug('content/year-8/1-3-square-cube-roots/lab.html'), null);
  assert.equal(labSlug('content/year-6/u/l/lab.html'), null);
  assert.equal(labSlug('content/year-8/u/Bad_Name/lab.html'), null);
});

test('the generated files list every lab', () => {
  const files = renderFiles([{ slug: 'y8-a', where: 'content/year-8/u/a/lab.html', html: ok }]);
  assert.match(
    files['packages/shared/src/labs/slugs.generated.ts'],
    /LAB_SLUGS: readonly string\[\] = \["y8-a"\];/,
  );
  assert.match(
    files['apps/mobile/src/features/labs/model/pages.generated.ts'],
    /"y8-a": "<!doctype/,
  );
  assert.equal(
    files['apps/web/src/features/labs/model/pages.generated.ts'],
    files['apps/mobile/src/features/labs/model/pages.generated.ts'],
  );
});

test('the generated pages carry the fonts once', () => {
  const css = "@font-face{font-family:'Jost'}";
  const files = renderFiles(
    [{ slug: 'y8-a', where: 'content/year-8/u/a/lab.html', html: ok }],
    css,
  );
  const pages = files['apps/web/src/features/labs/model/pages.generated.ts'];
  assert.match(pages, /export const LAB_FONT_CSS = "@font-face\{font-family:'Jost'\}";/);
  assert.equal(pages.split('@font-face').length, 2);
});
