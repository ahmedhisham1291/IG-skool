// The lesson lab "Two make one" (L8-15.2b), walked by touch: join two stages, choose the numbers, write the
// working, four challenges and the show.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = 'y8-15-2-0b-area-of-a-trapezium';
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

test('two make one lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('two make one lab: join, sides, lines, practice and the show', async ({ page }) => {
  test.setTimeout(120_000);
  const lab = await openLab(page, SLUG);
  expect(await smallTargets(page)).toEqual([]);

  // Step 1: drag before turning, turn, slide home, then the base and one stage.
  await touchDragTo(page, '[data-stage="s"]', '#scene', { x: 0.65, y: 0.32 });
  await expect(feedback(page)).toContainText('does not fit like this');
  await tap(page, '[data-stage="s"]');
  await expect(feedback(page)).toContainText('Upside down');
  await touchDragTo(page, '[data-stage="s"]', '#scene', { x: 250 / 360, y: 95.5 / 300 });
  await expect(feedback(page)).toContainText('They fit!');
  await answer(page, 32);
  await expect(feedback(page)).toContainText('end to end');
  await answer(page, 12);
  await answer(page, 36);
  await expect(feedback(page)).toContainText('36 is for two stages');
  await answer(page, 18);
  await press(page, 'Next step');

  // Step 2: a sloping side, the parallel sides, the height, the area.
  await tap(page, '[data-tag="s"]');
  await expect(feedback(page)).toContainText('not parallel');
  await tap(page, '[data-tag="a"]');
  await tap(page, '[data-tag="b"]');
  await tap(page, '[data-tag="s"]');
  await expect(feedback(page)).toContainText('not the height');
  await tap(page, '[data-tag="h"]');
  await answer(page, 60);
  await expect(feedback(page)).toContainText('Take half');
  await answer(page, 30);
  await press(page, 'Next step');

  // Step 3: one wrong line, then the four right ones.
  await press(page, 'A = (5 + 11) × 7');
  await expect(feedback(page)).toContainText('Where is the half?');
  await press(page, 'A = 1/2 × (5 + 11) × 7');
  await press(page, 'A = 1/2 × 16 × 7');
  await press(page, 'A = 8 × 7');
  await press(page, 'A = 56 cm');
  await expect(feedback(page)).toContainText('square units');
  await press(page, 'A = 56 cm²');
  await expect(eq(page)).toHaveText('Area = 56 cm²');
  await press(page, 'Next step');

  // Practice 1 to 4.
  await answer(page, 60);
  await expect(feedback(page)).toContainText('Take half');
  await answer(page, 30);
  await press(page, 'Next challenge');
  await answer(page, 33);
  await expect(feedback(page)).toContainText('half of 33');
  await answer(page, 16.5);
  await press(page, 'Next challenge');
  await press(page, 'The half is missing');
  await expect(feedback(page)).toContainText('The half is there');
  await press(page, 'The sides should be added');
  await press(page, 'Next challenge');
  await answer(page, 78);
  await expect(feedback(page)).toContainText('both of them');
  await answer(page, 39);
  await expect(page.locator('#found')).toContainText('The stage is ready!');
  await press(page, 'Keep the curtain up');

  // The show: one right area, read from the drawing, then three wrong ones.
  const words = (await page.locator('#scene').textContent()) ?? '';
  const [a = 0, b = 0, h = 0] = (words.match(/\d+/g) ?? []).map(Number);
  expect(a * b * h, 'the stage shows its three numbers').toBeGreaterThan(0);
  await answer(page, ((a + b) * h) / 2);
  await expect(feedback(page)).toContainText('Yes:');
  for (let i = 0; i < 3; i += 1) {
    await answer(page, 1);
    await expect(feedback(page)).toContainText('The curtain comes down a little!');
  }
  await expect(eq(page)).toHaveText('1 of 4 stages right');
  expect(await smallTargets(page)).toEqual([]);
  expect(lab.problems).toEqual([]);
  expect((await lab.messages()).length).toBeGreaterThan(0);
});
