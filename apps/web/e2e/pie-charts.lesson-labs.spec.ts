// The lesson lab "Pie charts: proportion and number" (L8-16.4a), walked by touch: one sector in two
// clubs, from the angle to the number, proportion against number, four challenges and Sector eye.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = 'y8-16-4-0a-comparing-pie-charts';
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

test('proportion and number lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('proportion and number lab: turn, number, compare, practice and Sector eye', async ({
  page,
}) => {
  test.setTimeout(120_000);
  const lab = await openLab(page, SLUG);
  expect(await smallTargets(page)).toEqual([]);

  // Step 1: drag the edge to 180 degrees, then to a quarter.
  await touchDragTo(page, '[data-edge="h"]', '#scene', { x: 244 / 360, y: 232 / 300 });
  await expect(feedback(page)).toContainText('180°. A quarter is smaller.');
  await touchDragTo(page, '[data-edge="h"]', '#scene', { x: 336 / 360, y: 140 / 300 });
  await expect(feedback(page)).toContainText('90° is a quarter');
  await press(page, 'The number of swimmers');
  await expect(feedback(page)).toContainText('not the same number');
  await press(page, 'The proportion of swimmers');
  await press(page, 'Next step');

  // Step 2: the part, then the number.
  await press(page, '1/4');
  await expect(feedback(page)).toContainText('A quarter is 90°');
  await press(page, '1/5');
  await answer(page, 72);
  await expect(feedback(page)).toContainText('72 is the angle');
  await answer(page, 40);
  await expect(eq(page)).toHaveText('40 kids want chocolate');
  await press(page, 'Next step');

  // Step 3: two questions, two answers.
  await tap(page, '[data-pie="Q"]');
  await expect(feedback(page)).toContainText('60° or 90°');
  await tap(page, '[data-pie="P"]');
  await tap(page, '[data-pie="P"]');
  await expect(feedback(page)).toContainText('Work out both');
  await tap(page, '[data-pie="Q"]');
  await expect(eq(page)).toHaveText('P: greater part. Q: greater number.');
  await press(page, 'Next step');

  // Practice 1 to 4.
  await answer(page, 60);
  await expect(feedback(page)).toContainText('difference of the totals');
  await answer(page, 20);
  await press(page, 'Next challenge');
  await press(page, 'It went up by 80 hours');
  await expect(feedback(page)).toContainText('Degrees are not hours');
  await press(page, 'It tripled');
  await press(page, 'Next challenge');
  await press(page, 'Less money');
  await expect(feedback(page)).toContainText('the total is bigger');
  await press(page, 'The same money');
  await press(page, 'Next challenge');
  await press(page, 'More people are blue in P');
  await expect(feedback(page)).toContainText('You need the totals');
  await press(page, 'A greater proportion is blue in P');
  await expect(page.locator('#found')).toContainText('The circle is full!');
  await press(page, 'Play Sector eye');

  // The game: six rounds by eye.
  await touchDragTo(page, '[data-eye="h"]', '#scene', { x: 284 / 360, y: 164 / 300 });
  for (let i = 0; i < 6; i += 1) {
    if (i) await press(page, 'Next round');
    await press(page, 'Check my sector');
    await expect(feedback(page)).toContainText('× 360 =');
  }
  await expect(eq(page)).toHaveText(/^Six rounds: \d+° away in all$/);
  expect(await smallTargets(page)).toEqual([]);
  expect(lab.problems).toEqual([]);
  expect((await lab.messages()).length).toBeGreaterThan(0);
});
