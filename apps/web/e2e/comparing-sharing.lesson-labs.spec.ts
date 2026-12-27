// The lesson lab "Choosing a chart: comparing and sharing" (L8-16.5a), walked by touch: pull the
// bars, split them, stack them, cut the pie, the four challenges and the kid's own vote.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = 'y8-16-5-0a-choosing-a-chart';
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
  await page.waitForTimeout(150);
}
async function answer(page: Page, n: number) {
  for (const d of String(n)) await press(page, d, 60);
  await press(page, 'Check');
}

test('comparing and sharing lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('comparing and sharing lab: four charts, practice and the vote', async ({ page }) => {
  test.setTimeout(120_000);
  const lab = await openLab(page, SLUG);
  expect(await smallTargets(page)).toEqual([]);

  // Step 1: a drag and taps to the four totals, then the tallest bar.
  await touchDragTo(page, '[data-bar="2"]', '#scene', { x: 0.733, y: (238 - 14 * 11.5) / 300 });
  await expect(feedback(page)).toContainText('Pizza: 14 votes. Right.');
  await tap(page, '[data-bar="0"]', 8);
  await tap(page, '[data-bar="1"]', 4);
  await tap(page, '[data-bar="3"]', 10);
  await expect(eq(page)).toHaveText('Tap the tallest bar');
  await tap(page, '[data-bar="3"]');
  await expect(feedback(page)).toContainText('Is there a taller bar?');
  await tap(page, '[data-bar="2"]');
  await expect(feedback(page)).toContainText('A bar chart compares');
  await press(page, 'Next step');

  // Step 2: split every bar.
  await tap(page, '[data-cut="0"]');
  for (const i of [1, 2, 3]) await tap(page, `[data-cut="${i}"]`);
  await press(page, '8A');
  await expect(feedback(page)).toContainText('only at 2');
  await press(page, '8B');
  await expect(eq(page)).toHaveText('8B: 8, 8A: 2');
  await press(page, 'Next step');

  // Step 3: stack the gold bars, by a drag and by taps.
  await touchDragTo(page, '[data-stack="0"]', '#scene', { x: 0.23, y: 0.5 });
  await expect(feedback(page)).toContainText('Popcorn: 5 from 8A, then 3 more from 8B.');
  await tap(page, '[data-stack="1"]');
  await tap(page, '[data-stack="2"]');
  await tap(page, '[data-stack="3"]');
  await answer(page, 8);
  await expect(feedback(page)).toContainText('only the gold part');
  await answer(page, 14);
  await expect(eq(page)).toHaveText('Pizza: 6 + 8 = 14');
  await press(page, 'Next step');

  // Step 4: cut the pie: 80 degrees by taps, 40 by taps, 140 by a drag round the circle.
  await tap(page, '[data-knife="k"]', 3);
  await press(page, 'Cut here');
  await expect(feedback(page)).toContainText('Your slice is 30°.');
  await tap(page, '[data-knife="k"]', 5);
  await press(page, 'Cut here');
  await expect(feedback(page)).toContainText('8 × 10° = 80°');
  await tap(page, '[data-knife="k"]', 4);
  await press(page, 'Cut here');
  await touchDragTo(page, '[data-knife="k"]', '#scene', {
    x: (180 + 112 * Math.sin((260 * Math.PI) / 180)) / 360,
    y: (152 - 112 * Math.cos((260 * Math.PI) / 180)) / 300,
  });
  await press(page, 'Cut here');
  await expect(eq(page)).toHaveText('The whole pie: 360°');
  await press(page, 'Next step');

  // Practice 1: four questions, four charts.
  await press(page, 'Bar chart');
  await expect(feedback(page)).toContainText('That chart is for comparing categories');
  for (const n of ['Pie chart', 'Bar chart', 'Compound bar chart', 'Dual bar chart'])
    await press(page, n);
  await press(page, 'Next challenge');
  // Practice 2: the gold part.
  await answer(page, 13);
  await expect(feedback(page)).toContainText('The top is the total');
  await answer(page, 7);
  await expect(feedback(page)).toContainText('13 − 6 = 7');
  await press(page, 'Next challenge');
  // Practice 3: the line between names.
  await tap(page, '[data-odd="1"]');
  await expect(feedback(page)).toContainText('B is fine');
  await tap(page, '[data-odd="0"]');
  await press(page, 'Next challenge');
  // Practice 4: a real reason.
  await press(page, 'because it looks nice');
  await expect(feedback(page)).toContainText('does not say what the chart shows');
  await press(page, 'because it shows the parts of one whole');
  await expect(page.locator('#found')).toContainText('You made a whole pizza!');
  await press(page, 'Run your own vote');

  // The kid's own vote, in four charts.
  await tap(page, '[data-vote="1"]', 3);
  await press(page, '8B votes');
  await press(page, 'Dual bar chart');
  await tap(page, '[data-vote="3"]', 2);
  await press(page, 'A crowd votes!');
  await expect(eq(page)).toHaveText('23 votes, side by side');
  await press(page, 'Compound bar chart');
  await press(page, 'Pie chart');
  await expect(eq(page)).toHaveText('23 votes, shared');
  expect(await smallTargets(page)).toEqual([]);
  expect(lab.problems).toEqual([]);
  expect((await lab.messages()).length).toBeGreaterThan(0);
});
