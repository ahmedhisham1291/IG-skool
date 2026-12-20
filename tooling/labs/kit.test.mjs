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
