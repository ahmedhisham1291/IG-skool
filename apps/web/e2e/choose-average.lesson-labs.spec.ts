// The lesson lab "Using statistics: choose the average" (L8-16.6b), walked by touch: three averages of a
// list, a frequency table, three jobs, four challenges and the secret lists.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = 'y8-16-6-0b-using-statistics-choose-the-average';
const feedback = (page: Page) => page.locator('#feedback');
const eq = (page: Page) => page.locator('#eq');

async function press(page: Page, name: string, wait = 250) {
  const b = page.getByRole('button', { name, exact: true }).first();
  await b.scrollIntoViewIfNeeded();
  await b.tap();
  await page.waitForTimeout(wait);
}
async function tap(page: Page, selector: string, times = 1) {
  for (let i = 0; i < times; i += 1) await touchTap(page, selector);
  await page.waitForTimeout(120);
}
async function answer(page: Page, n: number) {
  for (const d of String(n)) await press(page, d, 60);
  await press(page, 'Check');
}

test('choose the average lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('choose the average lab: three, table, choose, practice and the secret lists', async ({
  page,
}) => {
  test.setTimeout(120_000);
  const lab = await openLab(page, SLUG);
  expect(await smallTargets(page)).toEqual([]);

  // Step 1: in order, then mode, median, mean.
  await tap(page, '[data-num="0"]');
  await expect(feedback(page)).toContainText('a smaller one than 8');
  await tap(page, '[data-num="1"]');
  await tap(page, '[data-num="4"]');
  for (const i of [3, 0, 2]) await tap(page, `[data-num="${i}"]`);
  await answer(page, 2);
  await expect(feedback(page)).toContainText('how many times it comes');
  await answer(page, 3);
  await answer(page, 11);
  await expect(feedback(page)).toContainText('the mixed list');
  await answer(page, 5);
  await answer(page, 30);
  await expect(feedback(page)).toContainText('30 is the total');
  await answer(page, 6);
  await expect(eq(page)).toHaveText('One list: 3, 5 and 6');
  await press(page, 'Next step');

  // Step 2: the table.
  await answer(page, 4);
  await expect(feedback(page)).toContainText('4 is how many matches');
  await answer(page, 2);
  await answer(page, 14);
  await answer(page, 4);
  await expect(feedback(page)).toContainText('the number of rows');
  await answer(page, 10);
  await expect(eq(page)).toHaveText('Mode 2, mean 1.4 goals');
  await press(page, 'Next step');

  // Step 3: three jobs.
  await press(page, 'Mean');
  await expect(feedback(page)).toContainText('most often');
  await press(page, 'Mode');
  await press(page, 'Median');
  await press(page, 'Mean');
  await expect(eq(page)).toHaveText('Every average has its job');
  await press(page, 'Next step');

  // Practice 1 to 4.
  await press(page, 'The mode is 0');
  await expect(feedback(page)).toContainText('not in the list');
  await press(page, 'There is no mode');
  await press(page, 'Next challenge');
  await press(page, 'Both');
  await expect(feedback(page)).toContainText('Is it still 8?');
  await press(page, 'Only the mean');
  await press(page, 'Next challenge');
  await answer(page, 3);
  await expect(feedback(page)).toContainText('Count to the 5th family');
  await answer(page, 2);
  await press(page, 'Next challenge');
  await press(page, 'They added it up wrong');
  await expect(feedback(page)).toContainText('The sum is right');
  await press(page, 'The 54 pulls the mean up');
  await expect(page.locator('#found')).toContainText('Light the candles!');
  await press(page, 'Build a list');

  // The game: a drag and two taps open the first list, taps open the second one.
  await touchDragTo(page, '[data-bar="2"]', '#scene', { x: 180 / 360, y: (206 - 3 * 13.5) / 300 });
  await tap(page, '[data-bar="2"]', 2);
  await expect(eq(page)).toHaveText('List 1 is open!');
  await press(page, 'Next list');
  // 2, 4, 6, 8, 10 to 2, 4, 1, 11, 12: the median 4 and the mean 6.
  await tap(page, '[data-bar="2"]', 7);
  await tap(page, '[data-bar="3"]', 3);
  await tap(page, '[data-bar="4"]', 2);
  await expect(eq(page)).toHaveText('List 2 is open!');
  await press(page, 'Next list');
  expect(await smallTargets(page)).toEqual([]);
  expect(lab.problems).toEqual([]);
  expect((await lab.messages()).length).toBeGreaterThan(0);
});
