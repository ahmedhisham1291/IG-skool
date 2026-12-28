// The lesson lab "Stem-and-leaf diagrams: the best average" (L8-16.3b), walked by touch: the mean of
// eight boxes, a mean for every row, one value that pulls the mean, four challenges and the flash game.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, passTimeUntil, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = 'y8-16-3-0b-stem-and-leaf-diagrams-the-best-average';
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
  for (const d of String(n)) await press(page, d, 60);
  await press(page, 'Check');
}

test('best average lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('best average lab: mean, fair, pull, practice and the flash game', async ({ page }) => {
  test.setTimeout(120_000);
  const lab = await openLab(page, SLUG);
  expect(await smallTargets(page)).toEqual([]);

  // Step 1: collect the eight values, divide by the number of leaves.
  await tap(page, '[data-leaf="0"]');
  await expect(feedback(page)).toContainText('Add 14, not 4');
  for (const i of [1, 2, 3]) await tap(page, `[data-leaf="${i}"]`);
  await expect(eq(page)).toHaveText('Total so far: 74');
  for (const i of [4, 5, 6, 7]) await tap(page, `[data-leaf="${i}"]`);
  await answer(page, 4);
  await expect(feedback(page)).toContainText('There are 4 stems');
  await answer(page, 8);
  await expect(eq(page)).toHaveText('Mean: 192 ÷ 8 = 24');
  await press(page, 'Next step');

  // Step 2: the row with one value counts too much.
  await tap(page, '[data-hook="2"]');
  await expect(feedback(page)).toContainText('five boxes');
  await tap(page, '[data-hook="4"]');
  await press(page, 'Add the leaves, then ÷ 8');
  await expect(feedback(page)).toContainText('2 is not 42');
  await press(page, 'Add all 8 values, then ÷ 8');
  await expect(eq(page)).toHaveText('Every value counts once: 24');
  await press(page, 'Next step');

  // Step 3: drag the last box to 60.
  await touchDragTo(page, '[data-box="b"]', '#scene', { x: (24 + (55 * 312) / 70) / 360, y: 0.6 });
  await expect(feedback(page)).toContainText('Mean 24. We want 25.');
  await tap(page, '[data-box="b"]');
  await expect(eq(page)).toHaveText('Mean 25, median still 18');
  await press(page, 'The mean, 25');
  await expect(feedback(page)).toContainText('Four of the five boxes');
  await press(page, 'The median, 18');
  await press(page, 'Next step');

  // Practice 1 to 4.
  await press(page, 'Mean, 27');
  await expect(feedback(page)).toContainText('pulls the mean down');
  await press(page, 'Median, 32');
  await press(page, 'Next challenge');
  await answer(page, 4);
  await expect(feedback(page)).toContainText('how many players');
  await answer(page, 40);
  await press(page, 'Next challenge');
  await press(page, 'The mean');
  await expect(feedback(page)).toContainText('nobody can');
  await press(page, 'How many values');
  await press(page, 'Next challenge');
  await answer(page, 250);
  await expect(feedback(page)).toContainText('two stems');
  await answer(page, 125);
  await expect(page.locator('#found')).toContainText('The box is full!');
  await press(page, 'Play the flash game');

  // The game: six flashes, the same guess each time.
  for (let i = 0; i < 6; i += 1) {
    await press(page, i ? 'Next flash' : 'Start the flash', 300);
    if (i === 0) {
      await expect(eq(page)).toHaveText('Look!');
    }
    const check = page.getByRole('button', { name: 'Check', exact: true });
    await passTimeUntil(page, check);
    await check.waitFor();
    if (i === 0) {
      await answer(page, 90);
      await expect(feedback(page)).toContainText('a mountain of cherries');
    }
    await answer(page, 26);
    await expect(feedback(page)).toContainText('There were');
  }
  await expect(eq(page)).toHaveText(/^Mean \d+(\.\d)?, median \d+(\.5)?$/);
  expect(await smallTargets(page)).toEqual([]);
  expect(lab.problems).toEqual([]);
  expect((await lab.messages()).length).toBeGreaterThan(0);
});
