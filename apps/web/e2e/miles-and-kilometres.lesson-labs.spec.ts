// The lesson lab "Miles and kilometres" (L8-15.1a), walked by touch: groups on the road, the way home,
// stopping the coach, four challenges and the ice cream race.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = 'y8-15-1-0a-miles-and-kilometres';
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

test('miles and kilometres lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('miles and kilometres lab: road, back, stop, practice and the race', async ({ page }) => {
  test.setTimeout(120_000);
  const lab = await openLab(page, SLUG);
  expect(await smallTargets(page)).toEqual([]);

  // Step 1: five more groups, then the kilometres.
  await tap(page, '[data-spot="s"]');
  await expect(feedback(page)).toContainText('2 groups: 10 miles, 16 km.');
  for (let i = 0; i < 4; i += 1) await tap(page, '[data-spot="s"]');
  await answer(page, 30);
  await expect(feedback(page)).toContainText('A kilometre is shorter');
  await answer(page, 48);
  await expect(eq(page)).toHaveText('30 miles is about 48 km');
  await press(page, 'Next step');

  // Step 2: the wrong group, the right one, then the miles.
  await press(page, 'Groups of 5');
  await expect(feedback(page)).toContainText('88 is in kilometres');
  await press(page, 'Groups of 8');
  await answer(page, 11);
  await expect(feedback(page)).toContainText('11 is the number of groups');
  await answer(page, 55);
  await press(page, 'Next step');

  // Step 3: stop at 25 km, too far, then at 40 km.
  await touchDragTo(page, '[data-coach="c"]', '#scene', { x: 120 / 360, y: 180 / 300 });
  await expect(feedback(page)).toContainText('25 km is too short');
  await touchDragTo(page, '[data-coach="c"]', '#scene', { x: 280 / 360, y: 180 / 300 });
  await expect(feedback(page)).toContainText('Too far');
  await touchDragTo(page, '[data-coach="c"]', '#scene', { x: 180 / 360, y: 180 / 300 });
  await expect(feedback(page)).toContainText('5 × 8 = 40 km');
  await press(page, '1 km is about 8/5 of a mile');
  await expect(feedback(page)).toContainText('shorter than a mile');
  await press(page, '1 km is about 5/8 of a mile');
  await press(page, 'Next step');

  // Practice 1 to 4.
  await answer(page, 18);
  await expect(feedback(page)).toContainText('number of groups');
  await answer(page, 90);
  await press(page, 'Next challenge');
  await tap(page, '[data-pick="farm"]');
  await expect(feedback(page)).toContainText('Not the same unit');
  await tap(page, '[data-pick="zoo"]');
  await press(page, 'Next challenge');
  await answer(page, 35);
  await expect(feedback(page)).toContainText('it is in miles');
  await answer(page, 56);
  await press(page, 'Next challenge');
  await answer(page, 10);
  await expect(feedback(page)).toContainText('Two more miles');
  await answer(page, 11.2);
  await expect(page.locator('#found')).toContainText('We are at the beach!');
  await press(page, 'Save the ice cream');

  // The race: one right answer, read from the sign, then three wrong ones.
  const words = (await page.locator('#scene').textContent()) ?? '';
  const [, n, unit] = /Next stop(\d+) (miles|km)/.exec(words)!;
  await answer(page, unit === 'miles' ? (Number(n) / 5) * 8 : (Number(n) / 8) * 5);
  await expect(feedback(page)).toContainText('Yes:');
  for (let i = 0; i < 3; i += 1) {
    await answer(page, 1);
    await expect(feedback(page)).toContainText('One scoop melts!');
  }
  await expect(eq(page)).toHaveText('1 of 4 signs right');
  expect(await smallTargets(page)).toEqual([]);
  expect(lab.problems).toEqual([]);
  expect((await lab.messages()).length).toBeGreaterThan(0);
});
