// The lesson lab Comparing with averages and range (L8-16.6a), walked by touch: level goals out to
// the mean, compare two teams, drag an extreme value, compare groups of different sizes.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = 'y8-16-6-0a-comparing-with-averages-and-range';
const eq = (page: Page) => page.locator('#eq');
const fb = (page: Page) => page.locator('#feedback');

async function press(page: Page, name: string) {
  const b = page.getByRole('button', { name, exact: true }).first();
  await b.scrollIntoViewIfNeeded();
  await b.tap();
  await page.waitForTimeout(150);
}
async function tap(page: Page, selector: string) {
  await touchTap(page, selector);
  await page.waitForTimeout(200);
}

test('averages and range lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('averages and range lab: level out, compare, extreme value, group sizes', async ({ page }) => {
  const lab = await openLab(page, SLUG);
  expect(await smallTargets(page)).toEqual([]);
  // Team A 2, 3, 1: one goal from match 2 to match 3.
  await touchDragTo(page, '[data-col="1"]', '#scene', { x: 290 / 360, y: 0.5 });
  await expect(eq(page)).toHaveText('Level at 2: the mean is 2 goals');
  await press(page, 'Now Team B');
  // Team B 4, 0, 5: 1 → 2, 3 → 2, 3 → 2.
  for (const [from, to] of [
    [0, 1],
    [2, 1],
    [2, 1],
  ] as const) {
    await tap(page, `[data-col="${from}"]`);
    await tap(page, `[data-col="${to}"]`);
  }
  await expect(eq(page)).toHaveText('Level at 3: the mean is 3 goals');
  await expect(page.locator('#work')).toContainText('(4 + 0 + 5) ÷ 3 = 9 ÷ 3 = 3');
  await press(page, 'Next step');

  await press(page, 'Team A');
  await expect(fb(page)).toContainText('Compare the means');
  await press(page, 'Team B');
  await press(page, 'Show the ranges');
  await press(page, 'Team A');
  await expect(eq(page)).toHaveText('B scores more; A is more consistent');
  await press(page, 'Next step');

  await expect(eq(page)).toHaveText('Mean 5.7 · median 6');
  for (let i = 0; i < 5; i += 1) await tap(page, '[data-late]');
  await expect(eq(page)).toHaveText('Mean 9 · median 6');
  await press(page, 'The mean, 9');
  await press(page, 'The median, 6');
  await press(page, 'Next step');

  await press(page, 'Class Y');
  await expect(fb(page)).toContainText('bigger total');
  await press(page, 'Class X');
  await expect(eq(page)).toHaveText('Means: X 12, Y 10');
  expect((await lab.messages()).at(-1)).toBe('{"type":"lab-progress","done":6,"total":6}');
  expect(lab.problems).toEqual([]);
});
