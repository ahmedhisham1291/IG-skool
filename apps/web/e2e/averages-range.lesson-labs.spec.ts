// The lesson lab "Using statistics: the mean and the range" (L8-16.6a), walked by touch: level the
// towers, add up and divide, the range, four challenges and the reaction times.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, passTimeUntil, smallTargets, touchTap } from './lab-helpers';

const SLUG = 'y8-16-6-0a-comparing-with-averages-and-range';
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
  await page.waitForTimeout(120);
}
async function answer(page: Page, n: number) {
  for (const d of String(n)) await press(page, d, 60);
  await press(page, 'Check');
}

test('mean and range lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('mean and range lab: level, share, range, practice and the reaction times', async ({
  page,
}) => {
  test.setTimeout(120_000);
  const lab = await openLab(page, SLUG);
  expect(await smallTargets(page)).toEqual([]);

  // Step 1: five coins move from the tall towers to the short ones.
  await tap(page, '[data-tower="1"]');
  await expect(feedback(page)).toContainText('This tower is short');
  await tap(page, '[data-tower="0"]');
  await tap(page, '[data-tower="4"]');
  await expect(feedback(page)).toContainText('high enough');
  for (const i of [1, 0, 1, 4, 3, 4, 3, 4, 3]) await tap(page, `[data-tower="${i}"]`);
  await expect(eq(page)).toHaveText('The mean is 5');
  await press(page, 'Next step');

  // Step 2: the total, then the number of games with the zero.
  await answer(page, 36);
  await answer(page, 5);
  await expect(feedback(page)).toContainText('It counts!');
  await answer(page, 6);
  await expect(eq(page)).toHaveText('Mean: 6 points a game');
  await press(page, 'Next step');

  // Step 3: highest, lowest, range, consistent.
  await tap(page, '[data-tower="3"]');
  await expect(feedback(page)).toContainText('a higher one than 8');
  await tap(page, '[data-tower="1"]');
  await tap(page, '[data-tower="4"]');
  await answer(page, 14);
  await expect(feedback(page)).toContainText('do not add');
  await answer(page, 4);
  await press(page, 'Eslam, range 11');
  await expect(feedback(page)).toContainText('That is varied');
  await press(page, 'Hadeer, range 4');
  await press(page, 'Next step');

  // Practice 1 to 4.
  await press(page, 'Player A');
  await expect(feedback(page)).toContainText('A played more games');
  await press(page, 'Player B');
  await press(page, 'Next challenge');
  await answer(page, 2);
  await expect(feedback(page)).toContainText('the first take away the last');
  await answer(page, 13);
  await press(page, 'Next challenge');
  await press(page, 'It does not matter');
  await expect(feedback(page)).toContainText('look at the ranges');
  await press(page, 'Bus A');
  await press(page, 'Next challenge');
  await press(page, 'Talia: the smaller range');
  await expect(feedback(page)).toContainText('Who scores more?');
  await press(page, 'Omar: the higher mean');
  await expect(page.locator('#found')).toContainText('What a tower!');
  await press(page, 'Test your speed');

  // The game: one tap too early, then five good ones.
  await press(page, 'Start', 100);
  await tap(page, '[data-light="l"]');
  await expect(feedback(page)).toContainText('Too early');
  for (let i = 0; i < 5; i += 1) {
    await press(page, i ? 'Next try' : 'Start', 50);
    await passTimeUntil(page, page.locator('#scene', { hasText: 'Tap!' }));
    await expect(page.locator('#scene')).toContainText('Tap!');
    await touchTap(page, '[data-light="l"]');
    await expect(feedback(page)).toContainText('hundredths of a second');
  }
  await expect(eq(page)).toHaveText(/^Mean \d+, range \d+$/);
  expect(await smallTargets(page)).toEqual([]);
  expect(lab.problems).toEqual([]);
  expect((await lab.messages()).length).toBeGreaterThan(0);
});
