// The capture page in a headless Chrome: fonts loaded, every request refused (nothing may reach a
// CDN), and a DevTools session for fast screenshots. Used by render.mjs and check-layout.mjs.
import { chromium } from 'playwright';
import { buildPage } from './page.mjs';

export async function openPage(source) {
  const browser = await chromium.launch(
    process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
  );
  const page = await browser.newPage({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
  });
  // Everything is inlined; refuse any request so a stray URL can never reach a CDN.
  await page.route('**/*', (r) => r.abort());
  await page.setContent(await buildPage(source), { waitUntil: 'load' });
  await page.evaluate(async () => {
    const faces = [
      '500 40px Jost',
      '400 40px Inter',
      '500 40px Inter',
      '40px KaTeX_Main',
      'italic 40px KaTeX_Math',
      '40px KaTeX_Size1',
      '40px KaTeX_Size2',
      '40px KaTeX_AMS',
    ];
    await Promise.all(faces.map((f) => document.fonts.load(f)));
    await document.fonts.ready;
  });
  const cdp = await page.context().newCDPSession(page);
  return { browser, page, cdp };
}

export const shot = async (cdp, format) =>
  Buffer.from(
    (
      await cdp.send('Page.captureScreenshot', {
        format,
        quality: format === 'jpeg' ? 92 : undefined,
        optimizeForSpeed: true,
      })
    ).data,
    'base64',
  );
