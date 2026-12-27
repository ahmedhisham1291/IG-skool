// The lesson lab "Pie charts: find the total" (L8-16.4b), walked by touch: copies of a sector, the table,
// the same number in two charts, four challenges and the cat game.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = 'y8-16-4-0b-pie-charts-find-the-total';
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

test('find the total lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('find the total lab: copy, table, same, practice and the cat', async ({ page }) => {
  test.setTimeout(120_000);
  const lab = await openLab(page, SLUG);
  expect(await smallTargets(page)).toEqual([]);

  // Step 1: five more copies, then the total.
  await tap(page, '[data-spot="s"]');
  await expect(feedback(page)).toContainText('2 sectors make 120°');
  await tap(page, '[data-spot="s"]');
  for (let i = 0; i < 3; i += 1) await tap(page, '[data-spot="s"]');
  await expect(eq(page)).toHaveText('Full! How many cookies?');
  await answer(page, 13);
  await expect(feedback(page)).toContainText('Do not add');
  await answer(page, 42);
  await expect(eq(page)).toHaveText('6 × 7 = 42 cookies');
  await press(page, 'Next step');

  // Step 2: degrees for one, then two numbers.
  await answer(page, 40);
  await expect(feedback(page)).toContainText('40 is the total');
  await answer(page, 9);
  await answer(page, 126);
  await expect(feedback(page)).toContainText('126 is the angle');
  await answer(page, 14);
  await answer(page, 16);
  await expect(eq(page)).toHaveText('10 + 14 + 16 = 40 kids');
  await press(page, 'Next step');

  // Step 3: drag the sector to 90 degrees, then to 60.
  await touchDragTo(page, '[data-edge="h"]', '#scene', { x: 340 / 360, y: 140 / 300 });
  await expect(feedback(page)).toContainText('Total 96. We want 144.');
  await touchDragTo(page, '[data-edge="h"]', '#scene', { x: 329.5 / 360, y: 101 / 300 });
  await expect(feedback(page)).toContainText('144 is double 72');
  await press(page, 'Yes, everywhere');
  await expect(feedback(page)).toContainText('With other numbers it breaks');
  await press(page, 'Only if the number is the same');
  await press(page, 'Next step');

  // Practice 1 to 4.
  await answer(page, 9);
  await expect(feedback(page)).toContainText('Nine copies, yes');
  await answer(page, 45);
  await press(page, 'Next challenge');
  await answer(page, 64);
  await expect(feedback(page)).toContainText('no rule here');
  await answer(page, 24);
  await press(page, 'Next challenge');
  await answer(page, 30);
  await expect(feedback(page)).toContainText('there are 90 kites');
  await answer(page, 27);
  await press(page, 'Next challenge');
  await tap(page, '[data-pie="Q"]');
  await expect(feedback(page)).toContainText('a quarter of the school');
  await tap(page, '[data-pie="P"]');
  await expect(page.locator('#found')).toContainText('The pizza is safe!');
  await press(page, 'Save the pizza');

  // The game: one right total, read from the drawing, then three wrong ones.
  const words = (await page.locator('#scene').textContent()) ?? '';
  const deg = Number(/(\d+)° is/.exec(words)![1]);
  const n = Number(/is(\d+) slices/.exec(words)![1]);
  await answer(page, (360 / deg) * n);
  await expect(feedback(page)).toContainText('Yes:');
  for (let i = 0; i < 3; i += 1) {
    await answer(page, 1);
    await expect(feedback(page)).toContainText('The cat takes a step!');
  }
  await expect(eq(page)).toHaveText('1 of 4 totals right');
  expect(await smallTargets(page)).toEqual([]);
  expect(lab.problems).toEqual([]);
  expect((await lab.messages()).length).toBeGreaterThan(0);
});
