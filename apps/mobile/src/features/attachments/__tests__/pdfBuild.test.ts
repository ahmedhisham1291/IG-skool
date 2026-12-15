// The committed pdf.js page is what scripts/pdf-viewer.mjs builds from the installed pdfjs-dist:
// a hand edit fails here even when it updates the hashes too (docs/adr/0084).
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const SCRIPT = resolve(__dirname, '../../../../scripts/pdf-viewer.mjs');
const GENERATED = resolve(__dirname, '../model/pdfViewer.generated.ts');

function check(file: string): string {
  return execFileSync(process.execPath, [SCRIPT, '--check', file], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

describe('the generated pdf.js page', () => {
  it('holds the values the script builds from the installed package', () => {
    expect(check(GENERATED)).toMatch(/matches the installed pdfjs-dist/);
  });

  it('fails the check after a hand edit, hashes included', () => {
    const dir = mkdtempSync(join(tmpdir(), 'pdf-viewer-'));
    const edited = join(dir, 'pdfViewer.generated.ts');
    try {
      writeFileSync(
        edited,
        `${readFileSync(GENERATED, 'utf8')}export const PDFJS_LIB = 'a hand edit';\nexport const PDFJS_LIB_SHA256 = 'a matching hash';\n`,
      );
      expect(() => check(edited)).toThrow(/PDFJS_LIB_SHA256, PDFJS_LIB/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
