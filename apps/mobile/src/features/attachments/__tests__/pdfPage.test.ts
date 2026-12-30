import { version as installedPdfjs } from 'pdfjs-dist/package.json';
import { unpack } from '@/lib/packed';
import {
  buildPdfPage,
  MAX_PDF_BASE64,
  parsePdfPageMessage,
  PDF_PAGE_CSP,
  VIEWER_SCRIPT,
  VIEWER_SCRIPT_SHA256,
} from '../model/pdfPage';
import {
  PDFJS_LIB,
  PDFJS_LIB_SHA256,
  PDFJS_VERSION,
  PDFJS_WORKER,
  PDFJS_WORKER_SHA256,
} from '../model/pdfViewer.generated';

async function sha(text: string): Promise<string> {
  const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  let binary = '';
  for (const byte of new Uint8Array(digest)) binary += String.fromCharCode(byte);
  return btoa(binary);
}

const PDF = 'JVBERi0xLjQK';

describe('the bundled PDF page', () => {
  it('matches the installed pdfjs-dist (run the pdf-viewer script after an update)', () => {
    expect(PDFJS_VERSION).toBe(installedPdfjs);
  });

  it('allows exactly its three scripts, by hash', async () => {
    expect(await sha(VIEWER_SCRIPT)).toBe(VIEWER_SCRIPT_SHA256);
    expect(await sha(unpack(PDFJS_LIB))).toBe(PDFJS_LIB_SHA256);
    expect(await sha(unpack(PDFJS_WORKER))).toBe(PDFJS_WORKER_SHA256);
    const scripts = /script-src ([^;]+)/.exec(PDF_PAGE_CSP)?.[1]?.split(' ');
    expect(scripts).toEqual([
      `'sha256-${PDFJS_WORKER_SHA256}'`,
      `'sha256-${PDFJS_LIB_SHA256}'`,
      `'sha256-${VIEWER_SCRIPT_SHA256}'`,
    ]);
  });

  it('reaches nothing outside itself', () => {
    expect(PDF_PAGE_CSP).toContain("default-src 'none'");
    expect(PDF_PAGE_CSP).not.toMatch(/connect-src|https?:|unsafe-eval|'unsafe-inline'[^;]*script/);
    const page = buildPdfPage(PDF) ?? '';
    expect(page.indexOf('Content-Security-Policy')).toBeLessThan(page.indexOf('<script'));
    expect(page.match(/<script/g)).toHaveLength(4);
    expect(page).not.toMatch(/<script[^>]*\ssrc=/);
    expect(page).toContain(`<script type="application/octet-stream" id="file">${PDF}</script>`);
    expect(page.endsWith(`<script type="module">${VIEWER_SCRIPT}</script></body></html>`)).toBe(
      true,
    );
  });

  it('carries only plain base64 of an allowed size', () => {
    expect(buildPdfPage('</script><script>alert(1)</script>')).toBeNull();
    expect(buildPdfPage('')).toBeNull();
    expect(buildPdfPage('QUJD\nREVG')).toBeNull();
    expect(MAX_PDF_BASE64).toBe(27962028);
    expect(buildPdfPage('A'.repeat(MAX_PDF_BASE64 + 4))).toBeNull();
    expect(VIEWER_SCRIPT).toContain('isEvalSupported:false');
  });
});

describe('messages from the page', () => {
  it('reads the two well-formed messages', () => {
    expect(parsePdfPageMessage('{"type":"failed"}')).toEqual({ type: 'failed' });
    expect(parsePdfPageMessage('{"type":"shown","pages":3}')).toEqual({ type: 'shown', pages: 3 });
  });

  it.each([
    ['not a string', 42],
    ['not JSON', 'shown'],
    ['a message it never sends', '{"type":"ready"}'],
    ['an unknown type', '{"type":"open","url":"https://x.co"}'],
    ['a page count that is not a whole number', '{"type":"shown","pages":1.5}'],
    ['no pages', '{"type":"shown","pages":0}'],
    ['too long', `{"type":"failed","pad":"${'x'.repeat(80)}"}`],
    ['null', 'null'],
  ])('ignores %s', (_, data) => {
    expect(parsePdfPageMessage(data)).toBeNull();
  });
});
