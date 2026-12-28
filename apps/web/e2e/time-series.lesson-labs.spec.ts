// The lesson lab "Time series graphs: draw and read" (L8-16.2a), walked by touch: towers, the
// steepest piece, the trend arrow, the four challenges and the tapping game.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, passTimeUntil, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = 'y8-16-2-0a-time-series-graphs';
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

test('time series graphs lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('time series graphs lab: towers, steepest, trend, practice and the tapping game', async ({
  page,
}) => {
  test.setTimeout(120_000);
  const lab = await openLab(page, SLUG);
  expect(await smallTargets(page)).toEqual([]);

  // Step 1: a drag and taps build the towers, then the blocks go away.
  await touchDragTo(page, '[data-tower="0"]', '#scene', { x: 0.23, y: (238 - 12 * 11.75) / 300 });
  await expect(feedback(page)).toContainText('Sun: 12 minutes. Right.');
  await touchDragTo(page, '[data-tower="1"]', '#scene', { x: 0.39, y: (238 - 14 * 11.75) / 300 });
  await tap(page, '[data-tower="2"]', 9);
  await tap(page, '[data-tower="3"]', 3);
  await tap(page, '[data-tower="4"]', 2);
  await press(page, 'Take the towers away');
  await expect(eq(page)).toHaveText('A time series graph!');
  await press(page, 'Next step');

  // Step 2: the biggest rise, then the biggest change.
  await tap(page, '[data-piece="3"]');
  await expect(feedback(page)).toContainText('That is a fall. We want a rise.');
  await tap(page, '[data-piece="0"]');
  await expect(feedback(page)).toContainText('Yes, the biggest rise.');
  await tap(page, '[data-piece="1"]');
  await expect(feedback(page)).toContainText('Is there a steeper piece?');
  await tap(page, '[data-piece="3"]');
  await expect(eq(page)).toHaveText('Biggest change: −30');
  await press(page, 'Next step');

  // Step 3: three trends, by a drag and by taps.
  await press(page, 'This is the trend');
  await expect(feedback(page)).toContainText('Turn the arrow the way it goes.');
  await touchDragTo(page, '[data-arrow="a"]', '#scene', { x: 0.9, y: 0.7 });
  await press(page, 'This is the trend');
  await expect(feedback(page)).toContainText('the trend is down');
  await tap(page, '[data-arrow="a"]');
  await press(page, 'This is the trend');
  await tap(page, '[data-arrow="a"]');
  await press(page, 'This is the trend');
  await expect(eq(page)).toHaveText('Three trends found');
  await press(page, 'Next step');

  // Practice 1: join in order of time.
  await tap(page, '[data-pt="2"]');
  await expect(feedback(page)).toContainText('Which day is the first?');
  for (const i of [0, 1, 2, 3]) await tap(page, `[data-pt="${i}"]`);
  await tap(page, '[data-pt="4"]');
  await press(page, 'Next challenge');
  // Practice 2: the axis.
  await press(page, '0 to 700');
  await expect(feedback(page)).toContainText('squashed at the bottom');
  await press(page, '0 to 50');
  await expect(feedback(page)).toContainText('above the top');
  await press(page, '0 to 70');
  await press(page, 'Next challenge');
  // Practice 3: read one point.
  for (const d of '20') await press(page, d, 60);
  await press(page, 'Check');
  await expect(feedback(page)).toContainText('That is Wednesday');
  for (const d of '35') await press(page, d, 60);
  await press(page, 'Check');
  await expect(feedback(page)).toContainText('35 umbrellas');
  await press(page, 'Next challenge');
  // Practice 4: equal spaces.
  await tap(page, '[data-odd="1"]');
  await expect(feedback(page)).toContainText('B has equal spaces');
  await tap(page, '[data-odd="0"]');
  await expect(page.locator('#found')).toContainText('The phone is full!');
  await press(page, 'Now tap fast');

  // The kid's own data: the graph draws itself for 8 seconds.
  for (let i = 0; i < 24; i += 1) {
    await page.getByRole('button', { name: 'TAP!' }).tap();
    await page.waitForTimeout(120);
  }
  await passTimeUntil(page, page.locator('#eq', { hasText: 'taps in 8 seconds' }));
  await expect(eq(page)).toHaveText(/^\d+ taps in 8 seconds$/, { timeout: 15_000 });
  expect(await smallTargets(page)).toEqual([]);
  expect(lab.problems).toEqual([]);
  expect((await lab.messages()).length).toBeGreaterThan(0);
});
