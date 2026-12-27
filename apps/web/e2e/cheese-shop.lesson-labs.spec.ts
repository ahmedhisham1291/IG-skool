// The lesson lab "The cheese shop" (L8-15.3a), walked by touch: cut a block, area times length, the right
// height and unit, four challenges and the shop.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = 'y8-15-3-0a-volume-of-a-triangular-prism';
const feedback = (page: Page) => page.locator('#feedback');
const eq = (page: Page) => page.locator('#eq');

async function press(page: Page, name: string, wait = 250) {
  const b = page.getByRole('button', { name, exact: true }).first();
  await b.scrollIntoViewIfNeeded();
  await b.tap();
  await page.waitForTimeout(wait);
}
async function tap(page: Page, selector: string) {
  await touchTap(page, selector);
  await page.waitForTimeout(150);
}
async function answer(page: Page, n: number) {
  for (const d of String(n)) await press(page, d === '.' ? 'Decimal point' : d, 60);
  await press(page, 'Check');
}

test('cheese shop lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('cheese shop lab: cut, length, units, practice and the shop', async ({ page }) => {
  test.setTimeout(120_000);
  const lab = await openLab(page, SLUG);
  expect(await smallTargets(page)).toEqual([]);

  // Step 1: half a cut, the whole cut, then the volume of one piece.
  await touchDragTo(page, '[data-knife="k"]', '#scene', { x: 110 / 360, y: 196 / 300 });
  await expect(feedback(page)).toContainText('all the way');
  await touchDragTo(page, '[data-knife="k"]', '#scene', { x: 190 / 360, y: 246 / 300 });
  await expect(feedback(page)).toContainText('Two pieces');
  await answer(page, 240);
  await expect(feedback(page)).toContainText('240 is the whole block');
  await answer(page, 120);
  await press(page, 'Next step');

  // Step 2: the cross-section, then 5 cm and 7 cm long.
  await page.touchscreen.tap(...(await at(page, 160, 200)));
  await expect(feedback(page)).toContainText('Not this one');
  await page.touchscreen.tap(...(await at(page, 88, 215)));
  await expect(feedback(page)).toContainText('Yes, the triangle');
  await touchDragTo(page, '[data-pull="p"]', '#scene', { x: 237 / 360, y: 196 / 300 });
  await expect(feedback(page)).toContainText('Too small');
  await touchDragTo(page, '[data-pull="p"]', '#scene', { x: 275 / 360, y: 180 / 300 });
  await expect(eq(page)).toHaveText('15 × 7 = 105 cm³');
  await press(page, 'Next step');

  // Step 3: the sloping side, the height, the unit, the volume.
  await tap(page, '[data-tag="s"]');
  await expect(feedback(page)).toContainText('That side slopes');
  await tap(page, '[data-tag="h"]');
  await answer(page, 7);
  await answer(page, 280);
  await expect(feedback(page)).toContainText('Keep the half');
  await answer(page, 140);
  await press(page, 'Next step');

  // Practice 1 to 4.
  await answer(page, 240);
  await expect(feedback(page)).toContainText('Keep the half');
  await answer(page, 120);
  await press(page, 'Next challenge');
  await answer(page, 12);
  await expect(feedback(page)).toContainText('half of it');
  await answer(page, 6);
  await press(page, 'Next challenge');
  await press(page, 'The half is missing');
  await expect(feedback(page)).toContainText('the half is there');
  await press(page, 'mm and cm are mixed');
  await press(page, 'Next challenge');
  await tap(page, '[data-pick="p"]');
  await expect(feedback(page)).toContainText('work out both volumes');
  await tap(page, '[data-pick="q"]');
  await expect(page.locator('#found')).toContainText('The shop is open!');
  await press(page, 'Open the shop');

  // The shop: one right volume, read from the order, then three wrong ones.
  const words = (await page.locator('#scene').textContent()) ?? '';
  const [, b, h, l, unit] = /base (\d+) cmheight (\d+) cmlength (\d+) (mm|cm)/.exec(words)!;
  await answer(page, (Number(b) * Number(h) * Number(l)) / (unit === 'mm' ? 20 : 2));
  await expect(feedback(page)).toContainText('Yes:');
  for (let i = 0; i < 3; i += 1) {
    await answer(page, 1);
    await expect(feedback(page)).toContainText('The mouse takes a wedge!');
  }
  await expect(eq(page)).toHaveText('1 of 4 orders right');
  expect(await smallTargets(page)).toEqual([]);
  expect(lab.problems).toEqual([]);
  expect((await lab.messages()).length).toBeGreaterThan(0);
});

/** The screen place of a point of the drawing. */
async function at(page: Page, x: number, y: number): Promise<[number, number]> {
  await page.locator('#scene').scrollIntoViewIfNeeded();
  const box = (await page.locator('#scene').boundingBox())!;
  return [box.x + (x / 360) * box.width, box.y + (y / 300) * box.height];
}
