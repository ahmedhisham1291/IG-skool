import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

import { unpack } from '../../apps/mobile/scripts/pack.mjs';
import { LAB_MAX_BYTES, labProblems, labSlug, renderFiles } from './labs.mjs';

const ok =
  '<!doctype html><html><head><style>p{color:red}</style></head><body><script>1</script></body></html>';

test('a self-contained page passes', () => {
  assert.deepEqual(labProblems(ok), []);
  // An SVG namespace is a name, not a request.
  assert.deepEqual(
    labProblems(
      `<!doctype html><html><head><script>document.createElementNS('http://www.w3.org/2000/svg','g')</script></head></html>`,
    ),
    [],
  );
  // White space, a BOM, attributes and any case around the opening are fine.
  assert.deepEqual(
    labProblems(
      '\uFEFF<!DOCTYPE html>\n<html lang="en">\n  <HEAD>\n<title>t</title></head></html>',
    ),
    [],
  );
  // Reading the location, comparing it, or a word in the text is not a navigation.
  const reads = [
    '<script>const here = location.hash; if (location.hash === "#a") show();</script>',
    '<script>const onLocation = (location) => location.x;</script>',
    '<p>Mark the location of the point. Fetch (bring) a ruler and open (unfold) the map.</p>',
  ];
  for (const body of reads) {
    assert.deepEqual(labProblems(ok.replace('<style>', `${body}<style>`)), [], body);
  }
});

test('a lab opens with its head, before any code of its own', () => {
  const bad = [
    '<html><head></head></html>',
    '<!doctype html><head></head>',
    '<!doctype html><!-- <head> --><html><head></head></html>',
    '<!doctype html><script>1</script><html><head></head></html>',
    '<!doctype html><html><p>x</p><head></head></html>',
    '<p>x</p>',
  ];
  for (const html of bad) {
    assert.match(labProblems(html).join(), /does not open with <!doctype html>/, html);
  }
});

test('navigation and network APIs are refused, each with its own message', () => {
  const bad = [
    ['location = "https://example.com"', /assignment to location/],
    ["window.location.href='data:text/html,x'", /assignment to location/],
    ['location.assign(u)', /location\.assign/],
    ['document.location.replace(u)', /location\.replace/],
    ['window.open(u)', /window\.open/],
    ['document.write("<p>x</p>")', /document\.write/],
    ['document.writeln(page)', /document\.write/],
    ['new XMLHttpRequest()', /network or worker API/],
    ['new WebSocket(u)', /network or worker API/],
    ['new EventSource(u)', /network or worker API/],
    ['navigator.sendBeacon(u, d)', /network or worker API/],
    ['fetch(base + path)', /network or worker API/],
    ['new Worker(u)', /network or worker API/],
  ];
  for (const [code, why] of bad) {
    const problems = labProblems(ok.replace('<script>1</script>', `<script>${code}</script>`));
    assert.match(problems.join(), why, code);
  }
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
  assert.match(files['apps/web/src/features/labs/model/pages.generated.ts'], /"y8-a": "<!doctype/);
  // The phone's copy is packed (docs/adr/0154) and unpacks to the same page.
  const phone = files['apps/mobile/src/features/labs/model/pages.generated.ts'];
  const packed = /"y8-a": \{"title":null,"packed":"([A-Za-z0-9+/=]+)"\}/.exec(phone)?.[1];
  assert.equal(unpack(packed), ok);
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

test('only code that runs is read for navigation and network APIs', () => {
  const fine = [
    '<div data-location="here" data-href="x">x</div>',
    '<p>The location = (2, 3)</p>',
    '<script>const pos = {}; pos.location = 3; state.location = pos.location;</script>',
    '<p>Now we fetch (collect) the counters.</p>',
    '<!-- fetch(x) and window.open(y) -->',
    '<p title="window.open()">Never call "window.open()" here.</p>',
    '<svg><image href="data:image/png;base64,AAAA" /></svg>',
  ];
  for (const body of fine) {
    assert.deepEqual(labProblems(ok.replace('<body>', `<body>${body}`)), [], body);
  }
});

test('navigation through the page globals, handlers and markup is refused', () => {
  const bad = [
    ['<script>self.location.href = u</script>', /assignment to location in a script/],
    ['<script>top.location = u</script>', /assignment to location/],
    ['<script>globalThis.location.assign(u)</script>', /location\.assign/],
    ['<script>fetch(u) // fetch( in a comment is read too</script>', /network or worker API/],
    [`<button onclick="location='x'">Go</button>`, /an on\.\.\.= handler/],
    [`<button onclick='window.open("x")'>Go</button>`, /window\.open/],
    ['<meta http-equiv="refresh" content="0;url=x">', /meta http-equiv="refresh"/],
    ['<a href="javascript:void(0)">x</a>', /starts with (data|javascript):/],
    ['<form action="data:text/html,x"></form>', /starts with (data|javascript):/],
    ["<button formaction='javascript:go()'>x</button>", /starts with (data|javascript):/],
    ['<a href=data:text/html,x>x</a>', /starts with (data|javascript):/],
  ];
  for (const [body, why] of bad) {
    assert.match(labProblems(ok.replace('<body>', `<body>${body}`)).join(), why, body);
  }
});

test('the top line of a lab names the level and the chapter where the app shows its lesson', () => {
  const content = new URL('../../content/', import.meta.url);
  const json = (path) => JSON.parse(readFileSync(new URL(path, content), 'utf8'));
  let seen = 0;
  for (const year of readdirSync(content).filter((y) => /^year-\d+$/.test(y))) {
    const books = existsSync(new URL(`${year}/books.json`, content))
      ? json(`${year}/books.json`)
      : {};
    // A lesson in the list of another book is shown there; any other one in the chapter of its folder.
    const shown = new Map();
    for (const book of books.books ?? [])
      for (const unit of book.units)
        for (const { lesson } of unit.lessons)
          shown.set(lesson, `${book.title}, Chapter ${unit.number}`);
    for (const folder of readdirSync(new URL(`${year}/`, content)).filter((u) => /^\d/.test(u)))
      for (const lesson of readdirSync(new URL(`${year}/${folder}/`, content))) {
        const at = `${year}/${folder}/${lesson}/`;
        if (
          !existsSync(new URL(`${at}lab.html`, content)) ||
          json(`${at}pack.json`).lesson.withdrawn
        )
          continue;
        const page = readFileSync(new URL(`${at}lab.html`, content), 'utf8');
        const body = page.slice(page.indexOf('<body'));
        assert.doesNotMatch(body, /Year \d+(, lesson| ›)/, at);
        const line = /Level \d+, Chapter \d+/.exec(body)?.[0];
        if (!line) continue; // some recap labs have no top line
        seen += 1;
        const own = `Level ${year.slice(5)}, Chapter ${Number.parseInt(folder, 10)}`;
        assert.equal(line, shown.get(lesson) ?? own, at);
      }
  }
  assert.ok(seen > 200, `${seen} labs with a top line`);
});
