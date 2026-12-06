import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';

import { main, states, type Shot } from './screens';

const MAIN_DIR = path.resolve(__dirname, '../../../docs/screenshots/web');
const STATES_DIR = path.resolve(__dirname, '../test-results/screenshots');

async function capture(page: Page, shot: Shot, dir: string) {
  const violations: string[] = [];
  page.on('console', (message) => {
    if (/Content Security Policy/i.test(message.text())) violations.push(message.text());
  });
  if (shot.viewport) await page.setViewportSize(shot.viewport);
  await page.goto(shot.path);
  await page.evaluate(() => document.fonts.ready);
  // Let entrance animations finish so the picture shows the resting state.
  await page.waitForTimeout(400);
  await expect(page.locator('body')).toBeVisible();
  await page.screenshot({
    path: path.join(dir, `${shot.name}.png`),
    fullPage: shot.fullPage ?? false,
  });
  // Every page must work under the nonce CSP, gallery pages included.
  expect(violations).toEqual([]);
}

test.describe('screenshots', () => {
  for (const shot of main) {
    test(shot.name, async ({ page }) => capture(page, shot, MAIN_DIR));
  }
  for (const shot of states) {
    test(shot.name, async ({ page }) => capture(page, shot, STATES_DIR));
  }
});
