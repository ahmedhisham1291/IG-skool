// The lesson lab "Gold for every tile" (L9-7.2b), walked by touch: one tile, the bracket, the tile
// pulled bigger to find the rule, four challenges, six tiles and the cat.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = 'y8-7-2-0b-shaded-areas-in-terms-of-pi';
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

test('gold tiles lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('gold tiles lab: tile, bracket, rule, practice and the cat', async ({ page }) => {
  test.setTimeout(120_000);
  const lab = await openLab(page, SLUG);
  expect(await smallTargets(page)).toEqual([]);

  // Step 1: the side is the diameter; 900 and 225π.
  await answer(page, 15);
  await expect(feedback(page)).toContainText('from the middle to the edge');
  await answer(page, 30);
  await answer(page, 900);
  await answer(page, 225);
  await expect(eq(page)).toHaveText('Gold = 900 − 225π');
  await press(page, 'Next step');

  // Step 2: 225 outside, 4 inside.
  await answer(page, 5);
  await expect(feedback(page)).toContainText('there is a bigger one');
  await answer(page, 225);
  await answer(page, 900);
  await expect(feedback(page)).toContainText('Divide this part too');
  await answer(page, 4);
  await press(page, 'Next step');

  // Step 3: pull to r = 5, then to r = 12, then the rule.
  await touchDragTo(page, '[data-pull="c"]', '#scene', { x: 124 / 360, y: 168 / 300 });
  await expect(feedback(page)).toContainText('r = 5, and 25 outside');
  await touchDragTo(page, '[data-pull="c"]', '#scene', { x: 255 / 360, y: 37 / 300 });
  await expect(feedback(page)).toContainText('What is the rule?');
  await press(page, '2 × r');
  await expect(feedback(page)).toContainText('that gives 24');
  await press(page, 'r × r');
  await answer(page, 100);
  await answer(page, 2500);
  await press(page, 'Next step');

  // Practice 1 to 4.
  await answer(page, 80);
  await answer(page, 1600);
  await press(page, 'Next challenge');
  await answer(page, 400);
  await expect(feedback(page)).toContainText('half of r²');
  await answer(page, 200);
  await press(page, 'Next challenge');
  await answer(page, 900);
  await expect(feedback(page)).toContainText('smaller than the circle');
  await answer(page, 3600);
  await press(page, 'Next challenge');
  await tap(page, '[data-pick="one"]');
  await expect(feedback(page)).toContainText('Multiply out');
  await tap(page, '[data-pick="both"]');
  await expect(page.locator('#found')).toContainText('The garden shines!');
  await press(page, 'Paint six tiles');

  // The cat: one right answer, read from the picture, then three wrong ones.
  const paintTile = async (n: number) => {
    for (const d of String(n)) await press(page, d, 60);
    await press(page, 'Paint');
  };
  const words = (await page.locator('#scene').textContent()) ?? '';
  const r = Number(/r = (\d+)/.exec(words)?.[1] ?? 0);
  expect(r, 'the picture shows the radius').toBeGreaterThan(0);
  await paintTile(words.includes('(π − 2)') ? (r * r) / 2 : r * r);
  await expect(feedback(page)).toContainText('Yes:');
  for (let i = 0; i < 3; i += 1) {
    await paintTile(7);
    await expect(feedback(page)).toContainText('Miaow!');
  }
  await expect(eq(page)).toHaveText('1 of 4 tiles are gold');
  expect(await smallTargets(page)).toEqual([]);
  expect(lab.problems).toEqual([]);
  expect((await lab.messages()).length).toBeGreaterThan(0);
});
