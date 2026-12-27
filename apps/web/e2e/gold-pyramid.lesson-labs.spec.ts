// The lesson lab "The gold pyramid" (L8-15.4b), walked by touch: the height on the face, the areas,
// a triangular base, four challenges and the mummy.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchTap } from './lab-helpers';

const SLUG = 'y8-15-4-0b-surface-area-of-a-pyramid';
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

test('gold pyramid lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('gold pyramid lab: height, areas, three, practice and the mummy', async ({ page }) => {
  test.setTimeout(120_000);
  const lab = await openLab(page, SLUG);
  expect(await smallTargets(page)).toEqual([]);

  // Step 1: the height lies on the face.
  await tap(page, '[data-tag="in"]');
  await expect(feedback(page)).toContainText('inside the pyramid');
  await tap(page, '[data-tag="side"]');
  await expect(feedback(page)).toContainText('We need its height');
  await tap(page, '[data-tag="face"]');
  await expect(feedback(page)).toContainText('The gold lies on the face');
  await press(page, 'Next step');

  // Step 2: the base, one triangle, all five faces.
  await answer(page, 324);
  await answer(page, 108);
  await expect(feedback(page)).toContainText('12 is inside');
  await answer(page, 135);
  await answer(page, 540);
  await expect(feedback(page)).toContainText('Look under the pyramid');
  await answer(page, 864);
  await expect(eq(page)).toHaveText('Surface area = 864 cm²');
  await press(page, 'Next step');

  // Step 3: a triangular base, first with equal faces, then with taller sides.
  await answer(page, 3);
  await expect(feedback(page)).toContainText('Count the base too');
  await answer(page, 4);
  await answer(page, 28);
  await answer(page, 12);
  await answer(page, 48);
  await expect(feedback(page)).toContainText('The base did not change');
  await answer(page, 43);
  await expect(eq(page)).toHaveText('7 + 3 × 12 = 43 cm²');
  await press(page, 'Next step');

  // Practice 1 to 4.
  await answer(page, 112);
  await expect(feedback(page)).toContainText('What is under the pyramid?');
  await answer(page, 161);
  await press(page, 'Next challenge');
  await answer(page, 10);
  await expect(feedback(page)).toContainText('the area of one triangle');
  await answer(page, 5);
  await press(page, 'Next challenge');
  await answer(page, 196);
  await expect(feedback(page)).toContainText('Square the 2 first');
  await answer(page, 28);
  await press(page, 'Next challenge');
  await tap(page, '[data-pick="pyr"]');
  await expect(feedback(page)).toContainText('Compare them!');
  await tap(page, '[data-pick="cube"]');
  await expect(page.locator('#found')).toContainText('The museum is open!');
  await press(page, 'Do not wake the mummy');

  // The mummy: one right area, read from the picture, then three wrong ones.
  const words = (await page.locator('#scene').textContent()) ?? '';
  const read = /(\d+) cm\s*(\d+) cm\s*(ONE|the four|all five)/.exec(words);
  const [side, height] = [Number(read?.[1] ?? 0), Number(read?.[2] ?? 0)];
  expect(side * height, 'the picture shows its two lengths').toBeGreaterThan(0);
  const one = (side * height) / 2;
  const asked = read?.[3];
  await answer(
    page,
    asked === 'ONE' ? one : asked === 'the four' ? 4 * one : side * side + 4 * one,
  );
  await expect(feedback(page)).toContainText('Yes:');
  for (let i = 0; i < 3; i += 1) {
    await answer(page, 1);
    await expect(feedback(page)).toContainText('The mummy moves!');
  }
  await expect(eq(page)).toHaveText('1 of 4 areas right');
  expect(await smallTargets(page)).toEqual([]);
  expect(lab.problems).toEqual([]);
  expect((await lab.messages()).length).toBeGreaterThan(0);
});
