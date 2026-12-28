// The lesson lab "The pizza offer" (L9-7.1c), walked by touch: a half and a quarter, the edge of the
// table, area and perimeter in terms of pi, four challenges, six customers and the cat.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = 'y8-7-1-0c-area-of-part-of-a-circle';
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

test('pizza offer lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('pizza offer lab: cut, edge, pi, practice and the cat', async ({ page }) => {
  test.setTimeout(120_000);
  const lab = await openLab(page, SLUG);
  expect(await smallTargets(page)).toEqual([]);

  // Step 1: a semicircle, then a quarter-circle.
  await touchDragTo(page, '[data-knife="k"]', '#scene', { x: 180 / 360, y: 44 / 300 });
  await expect(feedback(page)).toContainText('less than a half');
  await touchDragTo(page, '[data-knife="k"]', '#scene', { x: 76 / 360, y: 148 / 300 });
  await expect(feedback(page)).toContainText('a semicircle');
  await answer(page, 100);
  await expect(feedback(page)).toContainText('the whole pizza');
  await answer(page, 50);
  await touchDragTo(page, '[data-knife="k"]', '#scene', { x: 180 / 360, y: 44 / 300 });
  await expect(feedback(page)).toContainText('a quarter-circle');
  await answer(page, 25);
  await press(page, 'Next step');

  // Step 2: the edge has two parts.
  await tap(page, '[data-edge="in"]');
  await expect(feedback(page)).toContainText('not on the edge');
  await tap(page, '[data-edge="arc"]');
  await tap(page, '[data-edge="flat"]');
  await answer(page, 6.3);
  await expect(feedback(page)).toContainText('only the curved part');
  await answer(page, 10.3);
  await press(page, 'Next step');

  // Step 3: 18π, 6π and 6π + 12.
  await answer(page, 36);
  await expect(feedback(page)).toContainText('the whole circle');
  await answer(page, 18);
  await answer(page, 6);
  await answer(page, 6);
  await expect(feedback(page)).toContainText('6 is the radius');
  await answer(page, 12);
  await press(page, 'Next step');

  // Practice 1 to 4.
  await answer(page, 300);
  await answer(page, 150);
  await press(page, 'Next challenge');
  await answer(page, 39.3);
  await expect(feedback(page)).toContainText('a semicircle');
  await answer(page, 19.6);
  await press(page, 'Next challenge');
  await answer(page, 78.5);
  await expect(feedback(page)).toContainText('That is his answer');
  await answer(page, 157.1);
  await press(page, 'Next challenge');
  await tap(page, '[data-pick="half"]');
  await expect(feedback(page)).toContainText('Compare!');
  await tap(page, '[data-pick="quarter"]');
  await expect(page.locator('#found')).toContainText('Everybody has pizza!');
  await press(page, 'Serve before the cat');

  // The cat: one right answer, read from the picture, then three wrong ones.
  const serve = async (n: number) => {
    for (const d of String(n)) await press(page, d, 60);
    await press(page, 'Serve');
  };
  const words = (await page.locator('#scene').textContent()) ?? '';
  const r = Number(/r = (\d+)/.exec(words)?.[1] ?? 0);
  expect(r, 'the picture shows the radius').toBeGreaterThan(0);
  await serve(words.startsWith('Curved') ? r : (r * r) / (words.includes('quarter') ? 4 : 2));
  await expect(feedback(page)).toContainText('Yes:');
  for (let i = 0; i < 3; i += 1) {
    await serve(1);
    await expect(feedback(page)).toContainText('Miaow!');
  }
  await expect(eq(page)).toHaveText('1 of 4 served');
  expect(await smallTargets(page)).toEqual([]);
  expect(lab.problems).toEqual([]);
  expect((await lab.messages()).length).toBeGreaterThan(0);
});
