// The lesson lab Scatter graphs (L9-15.2a), walked by touch: plot, type and strength, best fit, estimate, cause.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = 'y8-15-2-0a-scatter-graphs';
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

test('scatter graphs lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('scatter graphs lab: plot, type, best fit, estimate, cause', async ({ page }) => {
  const lab = await openLab(page, SLUG);
  // The grid: 0 to 10 hours from x = 50 to 340, 0 to 20 from y = 236 up to 40.
  const at = (x: number, y: number) => ({ x: (50 + 29 * x) / 360, y: (236 - 9.8 * y) / 300 });
  await touchDragTo(page, '[data-pt]', '#scene', at(8, 2));
  await press(page, 'Plot it here');
  await expect(fb(page)).toContainText('the wrong way round');
  await touchDragTo(page, '[data-pt]', '#scene', at(2, 7));
  await press(page, 'Up');
  await press(page, 'Plot it here');
  await expect(eq(page)).toHaveText('Salma: 5 hours, 12 scored');
  for (const p of [at(5, 12), at(7, 14), at(9, 17)]) {
    await touchDragTo(page, '[data-pt]', '#scene', p);
    await press(page, 'Plot it here');
  }
  await expect(eq(page)).toHaveText('Eight players, eight points');
  await next(page);

  await press(page, 'Positive');
  await expect(fb(page)).toContainText('What happens to the speed?');
  for (const a of ['Negative', 'No correlation', 'Positive', 'Strong', 'Strong'])
    await press(page, a);
  await expect(fb(page)).toContainText('most points are far from the line');
  await press(page, 'Weak');
  await expect(eq(page)).toHaveText('Type and strength');
  await next(page);

  await press(page, 'Check my line');
  await expect(fb(page)).toContainText('On the left side the line is too high');
  await touchDragTo(page, '[data-end="a"]', '#scene', at(0, 5));
  await press(page, 'Left end down');
  await touchDragTo(page, '[data-end="b"]', '#scene', at(10, 20));
  await press(page, 'Check my line');
  await expect(fb(page)).toContainText('nearly all the points are below the line');
  await press(page, 'Right end down');
  expect(await smallTargets(page)).toEqual([]);
  await press(page, 'Check my line');
  await expect(eq(page)).toHaveText('A good line of best fit');
  await next(page);

  await touchDragTo(page, '[data-reader]', '#scene', at(5, 0));
  await tap(page, '[data-reader]');
  await expect(eq(page)).toHaveText('Marker at 6 hours');
  await press(page, '6');
  await expect(fb(page)).toContainText('Read the other axis');
  await press(page, '13');
  await press(page, 'Yes: make the line longer and read it.');
  await expect(fb(page)).toContainText('41.5 out of 20');
  await press(page, 'No: 25 hours is outside the data.');
  await next(page);

  await press(page, 'Selling sun hats makes people buy ice cream.');
  await expect(fb(page)).toContainText('does not show a cause');
  await press(
    page,
    'On days with more hats sold, more ice creams are sold. The cause may be something else.',
  );
  await expect(eq(page)).toHaveText('Correlation is not a cause');
  expect((await lab.messages()).at(-1)).toBe('{"type":"lab-progress","done":7,"total":7}');
  expect(lab.problems).toEqual([]);
});
