// The lesson lab Time series graphs (L8-16.2a), walked by touch: plot the points, estimate between
// two points, the steepest rise, the trend, read and compare the temperature.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = 'y8-16-2-0a-time-series-graphs';
const eq = (page: Page) => page.locator('#eq');
const fb = (page: Page) => page.locator('#feedback');

async function press(page: Page, name: string, times = 1) {
  for (let i = 0; i < times; i += 1) {
    const b = page.getByRole('button', { name, exact: true }).first();
    await b.scrollIntoViewIfNeeded();
    await b.tap();
    await page.waitForTimeout(150);
  }
}
async function tap(page: Page, selector: string) {
  await touchTap(page, selector);
  await page.waitForTimeout(200);
}

test('time series graphs lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('time series graphs lab: plot, between, steepest, trend, read', async ({ page }) => {
  const lab = await openLab(page, SLUG);
  // All points start at 10 000; the scale is 0 to 20 000 over 196 units from y = 236.
  await touchDragTo(page, '[data-pt="0"]', '#scene', { x: 0.2, y: (236 - 0.9 * 196) / 300 });
  await expect(eq(page)).toHaveText('Year 0: 18 000 EGP');
  await tap(page, '[data-pt="1"]');
  await press(page, '+ 500', 7);
  await tap(page, '[data-pt="3"]');
  await press(page, '− 500', 3);
  await tap(page, '[data-pt="4"]');
  await press(page, '− 500', 5);
  expect(await smallTargets(page)).toEqual([]);
  await tap(page, '[data-pt="2"]');
  await press(page, '+ 500');
  await expect(eq(page)).toHaveText('Plotted and joined');
  await press(page, 'Next step');

  await press(page, '13 500 EGP');
  await expect(fb(page)).toContainText('one whole year');
  await tap(page, '[data-reader]');
  await expect(eq(page)).toHaveText('Marker at 0.5 years');
  await press(page, '15 750 EGP');
  await expect(page.locator('#work')).toContainText('(18 000 + 13 500) ÷ 2 = 15 750 EGP');
  await press(page, 'Next step');

  await tap(page, '[data-seg="4"]');
  await expect(fb(page)).toContainText('highest point');
  await tap(page, '[data-seg="3"]');
  await expect(eq(page)).toHaveText('Apr to May: +11 members');
  await press(page, 'Next step');

  await press(page, 'Going up');
  await press(page, 'Going up');
  await expect(fb(page)).toContainText('whole graph');
  await press(page, 'Going down');
  await press(page, 'No clear trend');
  await expect(eq(page)).toHaveText('All three trends');
  await press(page, 'Next step');

  await touchDragTo(page, '[data-reader]', '#scene', { x: 0.5, y: 236 / 300 });
  await expect(eq(page)).toHaveText(/Marker at \d\d:00/);
  await press(page, '23 °C');
  await tap(page, '[data-seg="4"]');
  await expect(fb(page)).toContainText('Is there a steeper one?');
  await tap(page, '[data-seg="5"]');
  await expect(eq(page)).toHaveText('16:00 to 18:00: −4 °C');
  expect((await lab.messages()).at(-1)).toBe('{"type":"lab-progress","done":6,"total":6}');
  expect(lab.problems).toEqual([]);
});
