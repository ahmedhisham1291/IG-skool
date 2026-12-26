// The lesson lab Comparing two sets of data (L9-15.5a), walked by touch: dual bars, percentage bars, compare, sort, choose a chart.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchDragTo } from './lab-helpers';

const SLUG = 'y8-15-5-0a-comparing-two-sets-of-data';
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
/** Next step, after a look at the size of everything that can be tapped on this one. */
async function next(page: Page) {
  expect(await smallTargets(page)).toEqual([]);
  await press(page, 'Next step');
}

test('comparing two sets lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('comparing two sets lab: numbers, shares, compare, sort, choose', async ({ page }) => {
  const lab = await openLab(page, SLUG);
  // The charts run from y = 236 up to 48 of 300: 0 to 20 students, or 0 to 100%.
  const up = (part: number) => (236 - 188 * part) / 300;
  await touchDragTo(page, '[data-bar="0"]', '#scene', { x: 0.32, y: up(0.75) });
  await expect(eq(page)).toHaveText('Football in 9B: 15');
  await press(page, '+ 1');
  await touchDragTo(page, '[data-bar="1"]', '#scene', { x: 0.59, y: up(0.7) });
  expect(await smallTargets(page)).toEqual([]);
  await touchDragTo(page, '[data-bar="2"]', '#scene', { x: 0.86, y: up(0.5) });
  await expect(eq(page)).toHaveText('A dual bar chart');
  await next(page);

  await touchDragTo(page, '[data-cut="cut1"]', '#scene', { x: 0.82, y: up(0.35) });
  await press(page, 'Check the bar');
  await expect(fb(page)).toContainText('16 out of 40 is not 35%');
  await press(page, 'Football +');
  expect(await smallTargets(page)).toEqual([]);
  await touchDragTo(page, '[data-cut="cut2"]', '#scene', { x: 0.62, y: up(0.75) });
  await press(page, 'Check the bar');
  await expect(eq(page)).toHaveText('Every bar is 100%');
  await next(page);

  await press(page, '9A');
  await expect(fb(page)).toContainText('Compare 10 and 16');
  await press(page, '9B');
  await press(page, '9B');
  await expect(fb(page)).toContainText('compare the shares');
  await press(page, 'Show the percentages');
  await press(page, '9A');
  await expect(eq(page)).toHaveText('More players, smaller share');
  await next(page);

  const num = 'Numbers: dual bars';
  const prop = 'Proportions: percentage bars';
  await press(page, prop);
  await expect(fb(page)).toContainText('asks how many');
  for (const a of [num, prop, num, prop]) await press(page, a);
  await expect(eq(page)).toHaveText('The question decides');
  await next(page);

  await press(page, 'Scatter graph');
  await expect(fb(page)).toContainText('Does that fit this job?');
  for (const c of [
    'Two frequency polygons',
    'Back-to-back stem-and-leaf',
    'Scatter graph',
    'Two time series graphs',
    'Compound bar chart',
  ])
    await press(page, c);
  await expect(eq(page)).toHaveText('Five jobs, five charts');
  expect((await lab.messages()).at(-1)).toBe('{"type":"lab-progress","done":6,"total":6}');
  expect(lab.problems).toEqual([]);
});
