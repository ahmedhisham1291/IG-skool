// The lesson lab Statistics for grouped data (L9-15.4a), walked by touch: modal class, median class, range, mean, why, compare.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = 'y8-15-4-0a-statistics-for-grouped-data';
const eq = (page: Page) => page.locator('#eq');
const fb = (page: Page) => page.locator('#feedback');

async function press(page: Page, name: string, times = 1) {
  for (let i = 0; i < times; i += 1) {
    const b = page.getByRole('button', { name, exact: true }).first();
    await b.scrollIntoViewIfNeeded();
    await b.tap();
    await page.waitForTimeout(120);
  }
}
async function tap(page: Page, selector: string) {
  await touchTap(page, selector);
  await page.waitForTimeout(150);
}
/** Next step, after a look at the size of everything that can be tapped on this one. */
async function next(page: Page) {
  expect(await smallTargets(page)).toEqual([]);
  await press(page, 'Next step');
}

test('grouped data lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('grouped data lab: modal, median, range, mean, why, compare', async ({ page }) => {
  const lab = await openLab(page, SLUG);
  await tap(page, '[data-row="3"]');
  await expect(fb(page)).toContainText('longest times, but only 6');
  expect(await smallTargets(page)).toEqual([]);
  await tap(page, '[data-row="1"]');
  await expect(eq(page)).toHaveText('Modal class: 10 ≤ t < 20');
  await next(page);

  await press(page, '12.5');
  await expect(fb(page)).toContainText('no student at 12.5');
  await press(page, '13th');
  await press(page, '10 ≤ t < 20');
  await expect(fb(page)).toContainText('ends at place 4 + 8 = 12');
  await press(page, '20 ≤ t < 30');
  await expect(eq(page)).toHaveText('Median in 20 ≤ t < 30');
  await next(page);

  await press(page, '30 minutes');
  await expect(fb(page)).toContainText('from the midpoints');
  await press(page, '40 minutes');
  await next(page);

  await press(page, '10');
  await expect(fb(page)).toContainText('end of the class');
  for (const m of ['5', '15', '25', '35']) await press(page, m);
  await expect(eq(page)).toHaveText('Total of the times: 525');
  await press(page, '÷ 4');
  await expect(fb(page)).toContainText('There are 4 classes');
  await press(page, '÷ 25');
  await expect(eq(page)).toHaveText('525 ÷ 25 = 21 minutes');
  await next(page);

  // The slider: 0 to 9 from x = 60 in steps of 26, at y = 226 of 280.
  await touchDragTo(page, '[data-slide]', '#scene', { x: 0.05, y: 226 / 280 });
  await expect(eq(page)).toHaveText('Exact mean here: 16 minutes');
  await touchDragTo(page, '[data-slide]', '#scene', { x: (60 + 8 * 26) / 360, y: 226 / 280 });
  expect(await smallTargets(page)).toEqual([]);
  await press(page, 'Higher');
  await expect(eq(page)).toHaveText('Exact mean here: 25 minutes');
  await press(page, 'Because 525 ÷ 25 is not exact.');
  await expect(fb(page)).toContainText('exactly 21');
  await press(page, 'Because we do not know the single values.');
  await next(page);

  await press(page, '156.25 minutes');
  await expect(fb(page)).toContainText('not by the 4 classes');
  await press(page, '25 minutes');
  await press(page, 'They are the same: both have 25 students.');
  await expect(fb(page)).toContainText('Compare the means');
  await press(page, '9N read for longer on average: 25 is more than 21.');
  await expect(eq(page)).toHaveText('9N read for longer');
  expect((await lab.messages()).at(-1)).toBe('{"type":"lab-progress","done":7,"total":7}');
  expect(lab.problems).toEqual([]);
});
