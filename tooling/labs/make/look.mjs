// Pictures of every view of plain labs, to look at with your own eyes (docs/LAB_GUIDE.md): each tab, each
// task and each question at 360 points, eight on a sheet. Nothing is written into the repository.
//   node tooling/labs/make/look.mjs <lab.html> <new folder outside the repository>
//   node tooling/labs/make/look.mjs <lab.html> <folder> "0:2:Longer*6;Move right"
// The last form shows one view after some taps: tab 0, task 2, "Longer" six times, then "Move right"
// (names of buttons as a screen reader says them). Give more of them to get more pictures.
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { basename, dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = resolve(import.meta.dirname, '..', '..', '..');
const web = createRequire(join(ROOT, 'apps', 'web', 'package.json'));
const { chromium } = web('@playwright/test');

const [lab, out, ...views] = process.argv.slice(2);
if (!lab || !out) {
  console.error(
    'look.mjs <lab.html> <folder outside the repository> ["tab:task:Button*times;Button" ...]',
  );
  process.exit(2);
}
if (resolve(out).startsWith(`${ROOT}/`)) throw new Error('choose a folder outside the repository');
mkdirSync(out, { recursive: true });

const fonts = ['Jost', 'Inter'].map((name) => {
  const id = name.toLowerCase();
  const dir = join(dirname(web.resolve(`@fontsource-variable/${id}/package.json`)), 'files');
  const file = readdirSync(dir).find((f) => f === `${id}-latin-wght-normal.woff2`);
  const data = readFileSync(join(dir, file)).toString('base64');
  return `@font-face{font-family:'${name}';font-weight:100 900;src:url(data:font/woff2;base64,${data}) format('woff2')}`;
});
const chrome = process.env.CHROMIUM_PATH ?? '/usr/bin/google-chrome';
const browser = await chromium.launch(existsSync(chrome) ? { executablePath: chrome } : {});
const name = basename(dirname(resolve(lab)));
const problems = [];

async function open(height) {
  const page = await browser.newPage({ viewport: { width: 360, height } });
  page.setDefaultTimeout(5000);
  page.on('pageerror', (e) => problems.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
  await page.goto(pathToFileURL(resolve(lab)).href);
  await page.addStyleTag({ content: fonts.join('') });
  await page.evaluate(() => document.fonts.ready);
  return page;
}
const shots = [];
if (views.length === 0) {
  const page = await open(720);
  const tabs = page.locator('.tab');
  const tasks = page.locator('#pick .btn');
  for (let t = 0; t < (await tabs.count()); t += 1) {
    await tabs.nth(t).click();
    for (let k = 0; k < Math.max(1, await tasks.count()); k += 1) {
      if (await tasks.count()) await tasks.nth(k).click();
      shots.push((await page.screenshot()).toString('base64'));
    }
  }
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (wide > 0) problems.push(`${wide} points too wide`);
  // The phone keeps the system text size: at twice the size nothing may scroll sideways either.
  const phone = await browser.newContext({
    viewport: { width: 360, height: 720 },
    isMobile: true,
    hasTouch: true,
  });
  const large = await phone.newPage();
  await large.goto(pathToFileURL(resolve(lab)).href);
  await large.addStyleTag({
    content: `${fonts.join('')}html{-webkit-text-size-adjust:200%;text-size-adjust:200%}`,
  });
  await large.evaluate(() => document.fonts.ready);
  for (const tab of await large.locator('.tab').all()) {
    await tab.click();
    const over = await large.evaluate(() => document.documentElement.scrollWidth - 360);
    if (over > 0)
      problems.push(`${await tab.textContent()}: ${over} points too wide with large text`);
  }
} else {
  for (const view of views) {
    const [, t, k, taps] = /^(\d+):(\d+):?(.*)$/s.exec(view);
    const page = await open(980);
    await page.locator('.tab').nth(Number(t)).click();
    // A step that is one long task has no task buttons.
    const task = page.locator('#pick .btn').nth(Number(k));
    if (await task.count()) await task.click();
    for (const tap of taps.split(';').filter(Boolean)) {
      const [, button, times] = /^(.*?)(?:\*(\d+))?$/.exec(tap);
      for (let i = 0; i < Number(times ?? 1); i += 1)
        await page.getByRole('button', { name: button, exact: true }).last().click();
    }
    shots.push((await page.screenshot()).toString('base64'));
    await page.close();
  }
}
const sheet = await browser.newPage({ viewport: { width: 1480, height: 900 } });
for (let i = 0; i < shots.length; i += 8) {
  const pictures = shots.slice(i, i + 8).map((s) => `<img src="data:image/png;base64,${s}">`);
  await sheet.setContent(
    `<body style="margin:0;background:#888;display:grid;grid-template-columns:repeat(4,360px);gap:10px">${pictures.join('')}`,
  );
  const file = join(out, `${name}${views.length ? '-taps' : ''}-${i / 8 + 1}.png`);
  await sheet.screenshot({ path: file, fullPage: true });
  console.log(file);
}
await browser.close();
console.log(
  `${shots.length} views, ${problems.length ? `PROBLEMS: ${problems.join('; ')}` : 'no error'}`,
);
process.exit(problems.length ? 1 : 0);
