// The lesson lab Frequency polygons (L9-15.1a), walked by touch: midpoints, plotting, reading, comparing, claims.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = 'y8-15-1-0a-frequency-polygons';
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

test('frequency polygons lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('frequency polygons lab: midpoints, plot, read, compare, claims', async ({ page }) => {
  const lab = await openLab(page, SLUG);
  await press(page, '0');
  await expect(fb(page)).toContainText('start of the class');
  for (const m of ['5', '15', '25', '35']) await press(page, m);
  await expect(eq(page)).toHaveText('Midpoints: 5, 15, 25, 35');
  await next(page);

  // The grid: 0 to 40 minutes from x = 48 to 344, 0 to 14 from y = 236 up to 40.
  const at = (t: number, f: number) => ({ x: (48 + 7.4 * t) / 360, y: (236 - 14 * f) / 300 });
  await touchDragTo(page, '[data-pt]', '#scene', at(0, 4));
  await press(page, 'Plot it here');
  await expect(fb(page)).toContainText('start of the class');
  await press(page, 'Right');
  await press(page, 'Plot it here');
  await touchDragTo(page, '[data-pt]', '#scene', at(15, 8));
  await press(page, 'Plot it here');
  await expect(fb(page)).toContainText('go up to the frequency, 9');
  await press(page, 'Up');
  await press(page, 'Plot it here');
  expect(await smallTargets(page)).toEqual([]);
  for (const p of [at(25, 12), at(35, 5)]) {
    await touchDragTo(page, '[data-pt]', '#scene', p);
    await press(page, 'Plot it here');
  }
  await expect(eq(page)).toHaveText('The frequency polygon of 9M');
  await next(page);

  await press(page, '35');
  await expect(fb(page)).toContainText('point above 35');
  await press(page, '12');
  await press(page, '6');
  await expect(fb(page)).toContainText('only one of the classes');
  await press(page, '8');
  await expect(page.locator('#work')).toContainText('0 ≤ t < 20: 2 + 6 = 8 students');
  await next(page);

  await tap(page, '[data-col="1"]');
  await expect(fb(page)).toContainText('9M has 9 students there');
  await tap(page, '[data-col="2"]');
  await tap(page, '[data-col="3"]');
  await press(page, '9N has more students: its line ends higher.');
  await expect(fb(page)).toContainText('Both classes have 30 students');
  await press(page, '9N usually takes longer: its highest point is further to the right.');
  await expect(eq(page)).toHaveText('9N usually takes longer');
  await next(page);

  await press(page, 'True');
  await press(page, 'True');
  await expect(fb(page)).toContainText('from 0 to 20 minutes');
  for (const a of ['False', 'Can’t tell', 'True']) await press(page, a);
  await expect(eq(page)).toHaveText('All four checked');
  expect((await lab.messages()).at(-1)).toBe('{"type":"lab-progress","done":7,"total":7}');
  expect(lab.problems).toEqual([]);
});
