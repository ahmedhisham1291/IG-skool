// The lesson lab "Time series graphs: compare and estimate" (L8-16.2b), walked by touch: two lines,
// between two points, decide with the trend, the four challenges and the kiosk game.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = 'y8-16-2-0b-time-series-graphs-compare-and-estimate';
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

test('compare and estimate lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('compare and estimate lab: two lines, between, decide, practice and the kiosk', async ({
  page,
}) => {
  test.setTimeout(120_000);
  const lab = await openLab(page, SLUG);
  expect(await smallTargets(page)).toEqual([]);

  // Step 1: the umbrella line by a drag and by taps, the key, the week the lines meet.
  await touchDragTo(page, '[data-pt="4"]', '#scene', { x: 0.87, y: (238 - (40 * 178) / 45) / 300 });
  await expect(feedback(page)).toContainText('Week 5: 40. Right.');
  await tap(page, '[data-pt="0"]', 1);
  await tap(page, '[data-pt="1"]', 3);
  await tap(page, '[data-pt="2"]', 5);
  await tap(page, '[data-pt="3"]', 6);
  await press(page, 'Add a key');
  await tap(page, '[data-week="2"]');
  await expect(feedback(page)).toContainText('35 kites and 15 umbrellas');
  await tap(page, '[data-week="3"]');
  await expect(eq(page)).toHaveText('Week 3: both 25');
  await press(page, 'Next step');

  // Step 2: the marker, then the estimate.
  await tap(page, '[data-reader="r"]', 2);
  await expect(eq(page)).toHaveText('Marker: 15 minutes');
  await answer(page, 40);
  await expect(feedback(page)).toContainText('That is a point she measured');
  await answer(page, 34);
  await expect(eq(page)).toHaveText('15 minutes: about 34 g');
  await press(page, 'Next step');

  // Step 3: two decisions.
  await press(page, 'Probably not enough');
  await expect(feedback(page)).toContainText('the trend is down');
  await press(page, 'Probably enough');
  await press(page, 'Probably not enough');
  await expect(eq(page)).toHaveText('Buy umbrellas, not kites');
  await press(page, 'Next step');

  // Practice 1: look between the points.
  await tap(page, '[data-look="11"]');
  await expect(feedback(page)).toContainText('Not hotter than 22°');
  await tap(page, '[data-look="13"]');
  await expect(feedback(page)).toContainText('24°!');
  await press(page, 'Next challenge');
  // Practice 2: how many points.
  await press(page, '200 points');
  await expect(feedback(page)).toContainText('until next year');
  await press(page, '8 points');
  await press(page, 'Next challenge');
  // Practice 3: compare at one time.
  await answer(page, 6);
  await expect(feedback(page)).toContainText('That is week 3');
  await answer(page, 14);
  await expect(feedback(page)).toContainText('33 − 19 = 14');
  await press(page, 'Next challenge');
  // Practice 4: the biggest gap.
  await tap(page, '[data-week="4"]');
  await expect(feedback(page)).toContainText('the gap is 7');
  await tap(page, '[data-week="2"]');
  await expect(page.locator('#found')).toContainText('The kiosk is ready!');
  await press(page, 'Run the kiosk');

  // The game: five weeks of orders.
  await touchDragTo(page, '[data-order="o"]', '#scene', { x: 0.5, y: 0.45 });
  for (let i = 0; i < 5; i += 1) {
    await tap(page, '[data-order="o"]');
    await press(page, 'Open the kiosk');
  }
  await expect(eq(page)).toHaveText(/^\d+ happy customers$/);
  expect(await smallTargets(page)).toEqual([]);
  expect(lab.problems).toEqual([]);
  expect((await lab.messages()).length).toBeGreaterThan(0);
});
