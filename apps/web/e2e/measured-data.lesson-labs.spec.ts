// The lesson lab "Frequency diagrams: measured data" (L8-16.1b), walked by touch: close the crack, read
// the signs, stack twelve times, the four challenges, and the stopwatch.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = 'y8-16-1-0b-frequency-diagrams-measured-data';
const feedback = (page: Page) => page.locator('#feedback');

async function press(page: Page, name: string) {
  const b = page.getByRole('button', { name, exact: true }).first();
  await b.scrollIntoViewIfNeeded();
  await b.tap();
  await page.waitForTimeout(300);
}
async function tap(page: Page, selector: string, wait = 700) {
  await touchTap(page, selector);
  await page.waitForTimeout(wait);
}

test('measured data lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('measured data lab: the crack, the signs, the stack, practice and the stopwatch', async ({
  page,
}) => {
  test.setTimeout(90_000);
  const lab = await openLab(page, SLUG);
  await tap(page, '[data-drop="block"]', 1200);
  await expect(feedback(page)).toContainText('falls through the crack');
  await touchDragTo(page, '[data-wall="wall"]', '#scene', { dx: 15 / 360 });
  await expect(page.locator('#eq')).toHaveText('The blue box ends at 4.5');
  await touchDragTo(page, '[data-wall="wall"]', '#scene', { dx: 20 / 360 });
  await expect(feedback(page)).toContainText('share one wall');
  await tap(page, '[data-drop="block"]');
  await tap(page, '[data-drop="block"]');
  await expect(feedback(page)).toContainText('the bars touch');
  expect(await smallTargets(page)).toEqual([]);
  await press(page, 'Next step');

  // 5 | 10 with the line under the second sign, then 5 | 15 with it under the first, then 4.9.
  await tap(page, '[data-home="1"]');
  await expect(feedback(page)).toContainText('no line under it, so exactly 5 is not allowed in');
  await touchDragTo(page, '[data-time="time"]', '#scene', { x: 0.3, y: 0.5 });
  await page.waitForTimeout(500);
  for (const home of [0, 1, 1, 0]) await tap(page, `[data-home="${home}"]`);
  await expect(page.locator('#eq')).toHaveText('All five times have one home');
  await expect(page.locator('#work')).toContainText('5 is in 5 ≤ t < 10');
  await press(page, 'Next step');

  // 7.5, 20, 13, 31.5, 10, 24, 18.5, 30, 3, 26, 15, 38 into 0-10, 10-20, 20-30, 30-40.
  await touchDragTo(page, '[data-friend="friend"]', '#scene', { x: 88 / 360, y: 0.6 });
  await tap(page, '[data-col="2"]', 200);
  await expect(feedback(page)).toContainText('20 is not more than 20');
  for (const c of [1, 1, 3, 0, 2, 1]) await tap(page, `[data-col="${c}"]`, 200);
  for (const c of [2, 0, 2, 1, 3]) await tap(page, `[data-col="${c}"]`, 200);
  await expect(page.locator('#work')).toContainText('3 + 4 + 3 + 2 = 12 friends');
  await press(page, 'Friends');
  await expect(feedback(page)).toContainText('friends, or seconds');
  await press(page, 'Time, t (seconds)');
  await press(page, 'Frequency (friends)');
  await press(page, 'Next step');

  await press(page, '4');
  await press(page, 'Check');
  await expect(feedback(page)).toContainText('only one bar');
  await press(page, '7');
  await press(page, 'Check');
  await press(page, 'Next challenge');
  await press(page, '9');
  await press(page, 'Check');
  await expect(feedback(page)).toContainText('How many MORE');
  await press(page, '4');
  await press(page, 'Check');
  await press(page, 'Next challenge');
  await press(page, 'True');
  await press(page, 'True');
  await expect(feedback(page)).toContainText('does not show the exact time');
  await press(page, 'Can’t tell');
  await press(page, 'False');
  await press(page, 'Next challenge');
  await press(page, '0–9, 10–19, 20–29');
  await expect(feedback(page)).toContainText('falls through the crack');
  await press(page, '0 < t ≤ 10, 10 < t ≤ 20, 20 < t ≤ 30');
  await expect(page.locator('#found')).toHaveText('All 7 done. Good morning!');
  expect((await lab.messages()).at(-1)).toBe('{"type":"lab-progress","done":7,"total":7}');
  expect(await smallTargets(page)).toEqual([]);

  await press(page, 'Now use the stopwatch');
  await press(page, 'Start');
  await page.waitForTimeout(2300);
  await press(page, 'Stop');
  await expect(page.locator('#eq')).toHaveText('Try 2 of 10');
  await expect(feedback(page)).toContainText('seconds goes in 2 < t ≤ 3');
  expect(lab.problems).toEqual([]);
});
