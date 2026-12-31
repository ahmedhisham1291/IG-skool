// Helpers of the lab tests: a bundled lab page served alone under the lab policy, with the phone
// app's bridge, and touch input (labs.spec.ts and the *.lesson-labs.spec.ts files).
import { type Locator, type Page } from '@playwright/test';
import { withLabFonts } from '@ig-skool/shared';

import { LAB_FONT_CSS, LAB_PAGES } from '../src/features/labs/model/pages.generated';
import { LAB_CSP } from '../src/lib/security-headers';

const URL = 'https://lab.test/';

export interface Lab {
  problems: string[];
  messages: () => Promise<string[]>;
}

/**
 * Chance without luck, for `walk-lab.sh <name> <cases>`: every call takes the next of `cases` even
 * steps, and case n starts at step n. Over all cases each call has taken every step, so each item of
 * a list no longer than `cases` is picked, or sorted to the front, in at least one of them.
 */
function fixChance([first, cases]: readonly [number, number]): void {
  let call = first;
  Math.random = () => ((call++ % cases) + 0.5) / cases;
}

/**
 * Lets `ms` of the lab's own time pass at once: its timers and frames run in order (Playwright's
 * clock), and its CSS transitions and animations move on by the same amount.
 */
async function passTime(page: Page, ms: number): Promise<void> {
  await page.clock.runFor(ms);
  await page.evaluate((by) => {
    for (const a of document.getAnimations()) a.currentTime = Number(a.currentTime ?? 0) + by;
  }, ms);
}

/**
 * Opens a lab. From here on `page.waitForTimeout(ms)` passes the lab's time instead of sleeping,
 * so a test may wait as long as a child would and it costs nothing (docs/adr/0149). Between the
 * waits the clock runs on at its normal speed, so `expect` polls as usual.
 */
export async function openLab(page: Page, slug: string): Promise<Lab> {
  const problems: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') problems.push(`console: ${m.text()}`);
  });
  page.on('pageerror', (e) => problems.push(`page error: ${e.message}`));
  await page.route('**/*', async (route) => {
    if (route.request().url() !== URL) {
      problems.push(`request: ${route.request().url()}`);
      return route.abort();
    }
    return route.fulfill({
      contentType: 'text/html; charset=utf-8',
      headers: { 'Content-Security-Policy': LAB_CSP },
      body: withLabFonts(LAB_PAGES[slug] ?? '', LAB_FONT_CSS),
    });
  });
  // The phone app's bridge: the lab reports its progress through it.
  await page.addInitScript(() => {
    const sent: string[] = [];
    Object.assign(window, {
      __sent: sent,
      ReactNativeWebView: { postMessage: (m: string) => sent.push(m) },
    });
  });
  const [chance, cases] = (process.env.LAB_RANDOM_CASE ?? '').split('/').map(Number);
  if (cases) await page.addInitScript(fixChance, [chance ?? 0, cases] as const);
  await page.clock.install();
  page.waitForTimeout = (ms) => passTime(page, ms);
  await page.goto(URL);
  return {
    problems,
    messages: () => page.evaluate(() => (window as unknown as { __sent: string[] }).__sent),
  };
}

/**
 * Passes the lab's time, a tenth of a second at a time, until `shown` is on the page: for the end
 * of a walk or a pour, and for what comes after a delay drawn by chance. It asserts nothing: the
 * `expect` stays in the test, after it.
 */
export async function passTimeUntil(page: Page, shown: Locator, limit = 15_000) {
  for (let ms = 0; ms < limit && !(await shown.count()); ms += 100) await page.waitForTimeout(100);
}

/** Visible controls smaller than 44 by 44 CSS pixels. */
export function smallTargets(page: Page) {
  return page.evaluate(() =>
    [...document.querySelectorAll('button, input, select, [role="button"], [tabindex="0"]')]
      .map((e) => ({ e, r: e.getBoundingClientRect() }))
      .filter(({ r }) => r.width > 0 && (r.width < 43.5 || r.height < 43.5))
      .map(({ e }) => (e.getAttribute('aria-label') ?? e.textContent ?? '').trim().slice(0, 40)),
  );
}

/** Drags a slider with one finger, from one fraction of its width to another. */
export async function touchDrag(page: Page, selector: string, from: number, to: number) {
  const target = page.locator(selector);
  await target.scrollIntoViewIfNeeded();
  const box = await target.boundingBox();
  if (!box) throw new Error(`no ${selector}`);
  const cdp = await page.context().newCDPSession(page);
  const at = (f: number) => [{ x: box.x + box.width * f, y: box.y + box.height / 2 }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(from) });
  for (let i = 1; i <= 10; i += 1) {
    const f = from + ((to - from) * i) / 10;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(f) });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

/** A finger tap on the middle of a piece of a lab's scene. */
export async function touchTap(page: Page, selector: string) {
  const target = page.locator(selector).first();
  await target.scrollIntoViewIfNeeded();
  const box = await target.boundingBox();
  if (!box) throw new Error(`no ${selector}`);
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
}

/** A finger drag from the middle of a piece to a point of its scene, as fractions of the scene. */
export async function touchDragTo(
  page: Page,
  selector: string,
  scene: string,
  to: { x: number; y: number } | { dx: number },
) {
  const target = page.locator(selector).first();
  await target.scrollIntoViewIfNeeded();
  const box = await target.boundingBox();
  const area = await page.locator(scene).boundingBox();
  if (!box || !area) throw new Error(`no ${selector}`);
  const x0 = box.x + box.width / 2;
  const y0 = box.y + box.height / 2;
  const x1 = 'dx' in to ? x0 + to.dx * area.width : area.x + area.width * to.x;
  const y1 = 'dx' in to ? y0 : area.y + area.height * to.y;
  const cdp = await page.context().newCDPSession(page);
  const at = (f: number) => [{ x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * f, id: 1 }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(0) });
  for (let i = 1; i <= 12; i += 1)
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(i / 12) });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(400);
}
