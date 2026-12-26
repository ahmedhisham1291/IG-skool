// The lesson lab "Simplifying ratios" (L8-12.1a) walked by touch, as a kid does.
import { expect, type Page, test } from '@playwright/test';

import { openLab, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = 'y8-12-1-0a-simplifying-ratios';
const eq = (page: Page) => page.locator('#eq');
const feedback = (page: Page) => page.locator('#feedback');

async function press(page: Page, name: string) {
  const b = page.getByRole('button', { name, exact: true }).first();
  await b.scrollIntoViewIfNeeded();
  await b.tap();
}
async function addBags(page: Page, n: number) {
  for (let i = 0; i < n; i += 1) await touchTap(page, '[data-bag="new"]');
}
async function noSideScroll(page: Page) {
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(0);
}
const shot = async (page: Page, name: string) => {
  if (process.env.LAB_SHOTS)
    await page.screenshot({
      path: `${process.env.LAB_SHOTS}/${name}-${page.viewportSize()?.width}.png`,
      fullPage: true,
    });
};

test('simplifying ratios lab: bags, three kinds, fix it', async ({ page }) => {
  test.slow();
  const lab = await openLab(page, SLUG);
  await shot(page, '0-open');
  // Step 1: a bag dragged by finger, then one that leaves some over, then the most.
  await touchDragTo(page, '[data-bag="new"]', '#table', { x: 0.5, y: 0.55 });
  await expect(eq(page)).toHaveText('12 : 18');
  await addBags(page, 1);
  await expect(eq(page)).toHaveText('12 : 18 = 6 : 9');
  await press(page, 'Close the bags');
  await expect(feedback(page)).toContainText('3 still divides 6 and 9');
  await expect(page.locator('#hintline')).toHaveText('Common factors so far: 2.');
  await addBags(page, 2);
  await expect(eq(page)).toHaveText('4 bags: 2 left over');
  await shot(page, '1-left-over');
  await addBags(page, 3);
  await expect(eq(page)).toHaveText('7 bags: 9 left over');
  await touchDragTo(page, '[data-bag="6"]', '#table', { x: 0.5, y: 0.93 });
  await expect(eq(page)).toHaveText('12 : 18 = 2 : 3');
  expect(await smallTargets(page)).toEqual([]);
  await noSideScroll(page);
  await press(page, 'Close the bags');
  await expect(page.locator('#work')).toContainText('Highest common factor: 6');
  await shot(page, '2-solved');

  await press(page, 'Next: three kinds');
  await addBags(page, 8);
  await expect(eq(page)).toHaveText('16 : 24 : 40 = 2 : 3 : 5');
  await shot(page, '3-three');
  await press(page, 'Close the bags');

  await press(page, 'Next: fix it');
  await expect(eq(page)).toHaveText('4 bags: 2 left over');
  await shot(page, '4-fix');
  await touchTap(page, '[data-bag="0"]');
  await touchTap(page, '[data-bag="0"]');
  await expect(eq(page)).toHaveText('8 : 20 : 6 = 4 : 10 : 3');
  await press(page, 'Close the bags');

  await expect(feedback(page)).toContainText('4 : 10 : 3 is the simplest form');
  expect((await lab.messages()).at(-1)).toBe('{"type":"lab-progress","done":3,"total":9}');
  expect(lab.problems).toEqual([]);
});

test('simplifying ratios lab: stages, practice, free play', async ({ page }) => {
  test.slow();
  const lab = await openLab(page, SLUG);
  await page.getByRole('tab', { name: /Stages/ }).tap();
  await touchTap(page, '[data-num="5"]');
  await expect(feedback(page)).toContainText('divides both 60 and 84');
  await touchDragTo(page, '[data-num="2"]', '#table', { x: 0.5, y: 0.55 });
  await expect(eq(page)).toHaveText('60 : 84 = 30 : 42');
  await shot(page, '5-stages');
  await touchTap(page, '[data-num="3"]');
  await touchTap(page, '[data-num="2"]');
  await expect(eq(page)).toHaveText('60 : 84 = 5 : 7');
  await shot(page, '6-stages-done');
  await press(page, 'Close the bags');

  await press(page, 'Next: practice');
  for (const [n, ratio] of [
    [4, '16 : 28 = 4 : 7'],
    [3, '12 : 27 : 21 = 4 : 9 : 7'],
  ] as const) {
    await addBags(page, n);
    await expect(eq(page)).toHaveText(ratio);
    await press(page, 'Close the bags');
    await press(page, 'Next challenge');
  }
  await touchTap(page, '[data-bag="0"]');
  await touchTap(page, '[data-bag="0"]');
  await press(page, 'Close the bags');
  await press(page, 'Next challenge');
  for (let i = 0; i < 3; i += 1) await touchTap(page, '[data-num="2"]');
  await expect(eq(page)).toHaveText('72 : 40 = 9 : 5');
  await press(page, 'Close the bags');
  await press(page, 'Next challenge');
  await addBags(page, 9);
  await press(page, 'Close the bags');
  await expect(page.locator('#order')).toHaveText('red roses : white roses');
  await shot(page, '7-order');
  await press(page, '3 : 2');
  await expect(feedback(page)).toContainText('The question asks for white roses to red roses');
  await press(page, '2 : 3');
  await expect(feedback(page)).toContainText('2 : 3 is the simplest form');
  await expect(page.locator('#count')).toHaveText('6 of 9 done in this lab');
  expect((await lab.messages()).at(-1)).toBe('{"type":"lab-progress","done":6,"total":9}');

  await press(page, 'Go to free play');
  await press(page, 'Fewer: Chocolates');
  await expect(page.locator('#goal')).toContainText('17 chocolates');
  await addBags(page, 1);
  await press(page, 'Close the bags');
  await expect(feedback(page)).toContainText('already in its simplest form');
  await shot(page, '8-free');
  expect(await smallTargets(page)).toEqual([]);
  await noSideScroll(page);
  expect(lab.problems).toEqual([]);
});
