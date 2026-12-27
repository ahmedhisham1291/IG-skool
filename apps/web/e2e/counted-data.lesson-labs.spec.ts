// The lesson lab "Frequency diagrams: counted data" (L8-16.1a), walked by touch: find the shape, one home
// for every number, draw the bars from a tally, the four challenges, and the tap race.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = 'y8-16-1-0a-frequency-diagrams';
const eq = (page: Page) => page.locator('#eq');
const feedback = (page: Page) => page.locator('#feedback');

async function press(page: Page, name: string, wait = 300) {
  const b = page.getByRole('button', { name, exact: true }).first();
  await b.scrollIntoViewIfNeeded();
  await b.tap();
  await page.waitForTimeout(wait);
}
async function tap(page: Page, selector: string) {
  await touchTap(page, selector);
  await page.waitForTimeout(150);
}

test('counted data lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('counted data lab: the shape, one home, draw it, practice and the tap race', async ({
  page,
}) => {
  test.setTimeout(90_000);
  const lab = await openLab(page, SLUG);
  await expect(eq(page)).toHaveText('15 numbers, 15 tiny piles');
  await press(page, '15 numbers', 1000);
  await expect(feedback(page)).toContainText('too few boxes');
  await press(page, '5 numbers', 1000);
  await expect(eq(page)).toHaveText('Now we see a shape');
  await press(page, 'Next step');

  // 0–5, 5–10, 10–15 count 19; drag the first end back, too far, and tap the others.
  await expect(eq(page)).toHaveText('6 + 9 + 4 = 19, not 15');
  await touchDragTo(page, '[data-end="0"]', '#scene', { dx: -42 / 360 });
  await expect(page.locator('#hintline')).toContainText('Yellow: in no box');
  await touchDragTo(page, '[data-end="0"]', '#scene', { dx: 21 / 360 });
  await tap(page, '[data-end="1"]');
  await expect(feedback(page)).toContainText('the boxes are not equal');
  await expect(eq(page)).toHaveText('4 + 7 + 4 = 15, but look at the boxes');
  expect(await smallTargets(page)).toEqual([]);
  await tap(page, '[data-end="2"]');
  await expect(eq(page)).toHaveText('4 + 7 + 4 = 15 friends');
  await press(page, 'Next step');

  // The tally 3, 8, 6, 3: drag the first bar, tap the others up.
  await touchDragTo(page, '[data-bar="0"]', '#scene', { x: 88 / 360, y: (196 - 3 * 15) / 300 });
  await expect(feedback(page)).toContainText('0–2 jokes: 3 days');
  for (const [i, n] of [
    [1, 8],
    [2, 6],
  ] as const)
    for (let k = 0; k < n; k += 1) await tap(page, `[data-bar="${i}"]`);
  for (let k = 0; k < 3; k += 1) await tap(page, '[data-bar="3"]');
  await expect(eq(page)).toHaveText('3 + 8 + 6 + 3 = 20 days');
  await press(page, 'Next step');

  await press(page, '6');
  await press(page, 'Check');
  await expect(feedback(page)).toContainText('only one bar');
  await press(page, '9');
  await press(page, 'Check');
  await press(page, 'Next challenge');
  await press(page, '5');
  await press(page, 'Check');
  await press(page, 'Next challenge');
  await press(page, 'True');
  await press(page, 'False');
  await press(page, 'True');
  await expect(feedback(page)).toContainText('does not show which');
  await press(page, 'Can’t tell');
  await press(page, 'Next challenge');
  await press(page, 'March');
  await expect(feedback(page)).toContainText('March has 31 days');
  await press(page, 'April');
  await expect(page.locator('#found')).toHaveText('All 7 done. Seven socks, no pairs!');
  expect((await lab.messages()).at(-1)).toBe('{"type":"lab-progress","done":7,"total":7}');

  await press(page, 'Now the tap race');
  for (let k = 0; k < 6; k += 1) await press(page, 'Tap! The first tap starts the race', 50);
  await page.waitForTimeout(3200);
  await expect(eq(page)).toHaveText('Race 2 of 8');
  await expect(feedback(page)).toContainText('taps goes in the class');
  expect(await smallTargets(page)).toEqual([]);
  expect(lab.problems).toEqual([]);
});
