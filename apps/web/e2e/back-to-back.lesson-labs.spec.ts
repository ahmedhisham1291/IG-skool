// The lesson lab Back-to-back stem-and-leaf (L9-15.3a), walked by touch: build, key, mode, median, range, compare.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchTap } from './lab-helpers';

const SLUG = 'y8-15-3-0a-back-to-back-stem-and-leaf-diagrams';
const eq = (page: Page) => page.locator('#eq');
const fb = (page: Page) => page.locator('#feedback');

async function press(page: Page, name: string, times = 1) {
  for (let i = 0; i < times; i += 1) {
    const b = page.getByRole('button', { name, exact: true }).first();
    await b.scrollIntoViewIfNeeded();
    await b.tap();
    await page.waitForTimeout(120);
  }
}
async function tap(page: Page, selector: string) {
  await touchTap(page, selector);
  await page.waitForTimeout(150);
}
/** Next step, after a look at the size of everything that can be tapped on this one. */
async function next(page: Page) {
  expect(await smallTargets(page)).toEqual([]);
  await press(page, 'Next step');
}

test('back-to-back stem-and-leaf lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('back-to-back stem-and-leaf lab: build, key, averages, compare', async ({ page }) => {
  const lab = await openLab(page, SLUG);
  await press(page, '28');
  await expect(fb(page)).toContainText('28 is not the smallest left');
  for (const v of [17, 19, 21, 24, 28, 31, 35, 35, 40]) await press(page, String(v));
  await expect(eq(page)).toHaveText('Both sides in order');
  await next(page);

  await press(page, '42 minutes');
  await expect(fb(page)).toContainText('reads the leaf first');
  await press(page, '24 minutes');
  await next(page);

  await tap(page, '[data-leaf="left0"]');
  await expect(fb(page)).toContainText('17 appears once');
  expect(await smallTargets(page)).toEqual([]);
  await tap(page, '[data-leaf="left7"]');
  await tap(page, '[data-leaf="right1"]');
  await expect(eq(page)).toHaveText('Modes: 35 and 16');
  await next(page);

  await tap(page, '[data-leaf="left2"]');
  await expect(fb(page)).toContainText('value number 3');
  await tap(page, '[data-leaf="left4"]');
  await tap(page, '[data-leaf="right4"]');
  await expect(eq(page)).toHaveText('Medians: 28 and 23');
  await next(page);

  await tap(page, '[data-leaf="left7"]');
  await expect(fb(page)).toContainText('35 is not the largest');
  for (const l of ['left8', 'left0', 'right8', 'right0']) await tap(page, `[data-leaf="${l}"]`);
  await expect(page.locator('#work')).toContainText('Nile Club: 45 − 12 = 33 minutes');
  await next(page);

  await press(page, 'The Delta Club: its median is higher.');
  await expect(fb(page)).toContainText('Is that faster or slower?');
  await press(page, 'The Nile Club: its median is lower.');
  await press(page, 'The Nile Club: its range is 33.');
  await expect(fb(page)).toContainText('more spread out');
  await press(page, 'The Delta Club: its range is 23.');
  await expect(eq(page)).toHaveText('Average first, then range');
  expect((await lab.messages()).at(-1)).toBe('{"type":"lab-progress","done":7,"total":7}');
  expect(lab.problems).toEqual([]);
});
