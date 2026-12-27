// The lesson lab "Wrap the present" (L8-15.4a), walked by touch: paint the net, add the areas, a right-angled
// end, four challenges and the party.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchTap } from './lab-helpers';

const SLUG = 'y8-15-4-0a-surface-area-of-a-triangular-prism';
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

test('wrap the present lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('wrap the present lab: net, add, right, practice and the party', async ({ page }) => {
  test.setTimeout(120_000);
  const lab = await openLab(page, SLUG);
  expect(await smallTargets(page)).toEqual([]);

  // Step 1: open the present, paint five faces, find the equal ones.
  await tap(page, '[data-box="b"]');
  await expect(feedback(page)).toContainText('This is the net');
  for (const id of ['A', 'B', 'C', 'D']) await tap(page, `[data-face="${id}"]`);
  await expect(eq(page)).toHaveText('4 of 5 faces painted');
  await tap(page, '[data-face="E"]');
  await press(page, 'A, B and C');
  await expect(feedback(page)).toContainText('A is on the 12 cm side');
  await press(page, 'B and C, D and E');
  await press(page, 'Next step');

  // Step 2: three areas and the total.
  await answer(page, 108);
  await answer(page, 90);
  await answer(page, 96);
  await expect(feedback(page)).toContainText('half of it');
  await answer(page, 48);
  await answer(page, 246);
  await expect(feedback(page)).toContainText('C and E need paper too');
  await answer(page, 384);
  await expect(eq(page)).toHaveText('Surface area = 384 cm²');
  await press(page, 'Next step');

  // Step 3: the side that is not needed, the triangle, the total.
  await tap(page, '[data-tag="a"]');
  await expect(feedback(page)).toContainText('makes the right angle');
  await tap(page, '[data-tag="c"]');
  await answer(page, 120);
  await answer(page, 420);
  await expect(feedback(page)).toContainText('One end is missing');
  await answer(page, 540);
  await press(page, 'Next step');

  // Practice 1 to 4.
  await answer(page, 196);
  await expect(feedback(page)).toContainText('That is four');
  await answer(page, 280);
  await press(page, 'Next challenge');
  await tap(page, '[data-pick="prism"]');
  await expect(feedback(page)).toContainText('Work it out');
  await tap(page, '[data-pick="cube"]');
  await press(page, 'Next challenge');
  await answer(page, 168);
  await expect(feedback(page)).toContainText('One end is missing');
  await answer(page, 228);
  await press(page, 'Next challenge');
  await tap(page, '[data-pick="no"]');
  await expect(feedback(page)).toContainText('the same end');
  await tap(page, '[data-pick="yes"]');
  await expect(page.locator('#found')).toContainText('The present is ready!');
  await press(page, 'Save the cake');

  // The party: one right area, worked out from the drawing, then three wrong ones.
  const words = (await page.locator('#scene').textContent()) ?? '';
  const [a = 0, b = 0, c = 0, l = 0] = [...words.matchAll(/(\d+) cm/g)].map((m) => Number(m[1]));
  expect(a * b * c * l, 'the present shows its four lengths').toBeGreaterThan(0);
  const sides = (a + b + c) * l;
  await answer(
    page,
    words.includes('ONE') ? (a * b) / 2 : words.includes('three') ? sides : sides + a * b,
  );
  await expect(feedback(page)).toContainText('Yes:');
  for (let i = 0; i < 3; i += 1) {
    await answer(page, 1);
    await expect(feedback(page)).toContainText('The dog eats a slice!');
  }
  await expect(eq(page)).toHaveText('1 of 4 areas right');
  expect(await smallTargets(page)).toEqual([]);
  expect(lab.problems).toEqual([]);
  expect((await lab.messages()).length).toBeGreaterThan(0);
});
