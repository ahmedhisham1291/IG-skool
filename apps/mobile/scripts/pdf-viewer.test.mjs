// The committed pdf.js page is what pdf-viewer.mjs builds from the installed pdfjs-dist: a hand
// edit fails here even when it updates the hashes too (docs/adr/0084). CI runs it in `checks`.
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { GENERATED, differences } from './pdf-viewer.mjs';

test('the generated page holds the values built from the installed package', () => {
  assert.deepEqual(differences(GENERATED), []);
});

test('a hand edit fails the check, hashes included', () => {
  const dir = mkdtempSync(join(tmpdir(), 'pdf-viewer-'));
  const edited = join(dir, 'pdfViewer.generated.ts');
  try {
    writeFileSync(
      edited,
      `${readFileSync(GENERATED, 'utf8')}export const PDFJS_LIB = 'a hand edit';\n` +
        `export const PDFJS_LIB_SHA256 = 'a matching hash';\n`,
    );
    assert.deepEqual(differences(edited), ['PDFJS_LIB_SHA256', 'PDFJS_LIB']);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
