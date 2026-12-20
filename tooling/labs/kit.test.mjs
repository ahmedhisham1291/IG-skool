import assert from 'node:assert/strict';
import { test } from 'node:test';

import { buildLab } from './kit.mjs';
import { labProblems } from './labs.mjs';

const src =
  '<!doctype html><html lang="en"><head><title>t</title><!-- lab-kit: css --></head>' +
  '<body><!-- lab-kit: js --><script>Kit.$("x")</script></body></html>';

test('the kit goes in place of the two markers', () => {
  const out = buildLab(src, 'p{color:red}', 'var Kit = {};');
  assert.match(out, /<style>\n {6}p\{color:red\}\n {4}<\/style>/);
  assert.match(out, /<script>\n {6}var Kit = \{\};\n {4}<\/script><script>Kit/);
  assert.doesNotMatch(out, /lab-kit: (css|js) -->/);
  assert.deepEqual(labProblems(out), []);
});

test('a source without both markers, or with one twice, is refused', () => {
  assert.throws(() => buildLab(src.replace('<!-- lab-kit: js -->', ''), '', ''), /js/);
  assert.throws(() => buildLab(src + '<!-- lab-kit: css -->', '', ''), /css/);
});

test('a replacement pattern in the kit is inserted as written', () => {
  assert.match(buildLab(src, '', "s.replace(/a/, '$&$1')"), /'\$&\$1'/);
});

test('the kit escapes text: a tag inside a label stays text', async () => {
  const { readFileSync } = await import('node:fs');
  const { runInNewContext } = await import('node:vm');
  const src = readFileSync(new URL('./kit/kit.js', import.meta.url), 'utf8');
  const sandbox = { window: {}, document: { getElementById: () => null } };
  runInNewContext(`${src}\nthis.Kit = Kit;`, sandbox);
  const nasty = '<scr<script>ipt>alert(1)</script> and <img src=x onerror="go()">';
  const out = sandbox.Kit.esc(nasty);
  assert.doesNotMatch(out, /[<>"]/);
  assert.equal(
    out.replace(
      /&lt;|&gt;|&quot;|&#39;|&amp;/g,
      (m) => ({ '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&amp;': '&' })[m],
    ),
    nasty,
  );
  const attrs = sandbox.Kit.piece('block', '1" onclick="x', nasty);
  assert.doesNotMatch(attrs, /<|onclick="x/);
  assert.match(attrs, /aria-label="&lt;scr&lt;script&gt;ipt&gt;/);
});
