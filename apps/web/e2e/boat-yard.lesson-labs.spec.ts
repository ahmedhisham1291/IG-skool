// The lesson lab "The boat yard" (L8-15.2c), walked by touch: halve the easy number, estimate, units, four
// challenges and the sea.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchTap } from './lab-helpers';

const SLUG = 'y8-15-2-0c-trapezium-easy-order-estimates-and-units';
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

test('boat yard lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('boat yard lab: halve, estimate, units, practice and the sea', async ({ page }) => {
  test.setTimeout(120_000);
  const lab = await openLab(page, SLUG);
  expect(await smallTargets(page)).toEqual([]);

  // Step 1: the hard number, the easy one, then the area; twice more.
  await press(page, 'Halve 17');
  await expect(feedback(page)).toContainText('not the easiest way');
  await press(page, 'Halve 4');
  await answer(page, 17);
  await expect(feedback(page)).toContainText('halved twice');
  await answer(page, 34);
  await press(page, 'Halve 14');
  await answer(page, 21);
  await press(page, 'Multiply first');
  await answer(page, 13.5);
  await expect(eq(page)).toHaveText('Halve once, where it is easy');
  await press(page, 'Next step');

  // Step 2: round three numbers, estimate, choose the exact answer.
  await answer(page, 4);
  await expect(feedback(page)).toContainText('Less than five');
  await answer(page, 3);
  await answer(page, 7);
  await answer(page, 5);
  await answer(page, 50);
  await expect(feedback(page)).toContainText('Take half of 50');
  await answer(page, 25);
  await press(page, '48.48 m²');
  await expect(feedback(page)).toContainText('forgot the half');
  await press(page, '24.24 m²');
  await press(page, 'Next step');

  // Step 3: the different unit, then the area.
  await tap(page, '[data-tag="a"]');
  await expect(feedback(page)).toContainText('That one is in cm');
  await tap(page, '[data-tag="h"]');
  await answer(page, 5);
  await answer(page, 300);
  await expect(feedback(page)).toContainText('not 50');
  await answer(page, 30);
  await press(page, 'Next step');

  // Practice 1 to 4.
  await press(page, '30.81 m²');
  await expect(feedback(page)).toContainText('about double');
  await press(page, '15.405 m²');
  await press(page, 'Next challenge');
  await answer(page, 161);
  await expect(feedback(page)).toContainText('not 40 cm');
  await answer(page, 35);
  await press(page, 'Next challenge');
  await answer(page, 370);
  await expect(feedback(page)).toContainText('not 8 × 50');
  await answer(page, 10);
  await press(page, 'Next challenge');
  await press(page, '6 × 6 = 36');
  await expect(feedback(page)).toContainText('That works');
  await press(page, '6 × 3 = 18');
  await expect(page.locator('#found')).toContainText('The boat is ready!');
  await press(page, 'Keep the sea out');

  // The sea: one right area, read from the drawing, then three wrong ones.
  const words = (await page.locator('#scene').textContent()) ?? '';
  const [a = 0, b = 0, h = 0] = (words.match(/\d+/g) ?? []).map(Number);
  expect(a * b * h, 'the piece shows its three numbers').toBeGreaterThan(0);
  await answer(page, ((a + b) * h) / (words.includes('mm') ? 20 : 2));
  await expect(feedback(page)).toContainText('Yes:');
  for (let i = 0; i < 3; i += 1) {
    await answer(page, 1);
    await expect(feedback(page)).toContainText('The sea comes higher!');
  }
  await expect(eq(page)).toHaveText('1 of 4 pieces right');
  expect(await smallTargets(page)).toEqual([]);
  expect(lab.problems).toEqual([]);
  expect((await lab.messages()).length).toBeGreaterThan(0);
});
