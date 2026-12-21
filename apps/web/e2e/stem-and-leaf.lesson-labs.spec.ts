// The lesson lab Stem-and-leaf diagrams (L8-16.3a), walked by touch: build the diagram in order,
// read the key, the mode, the median and the range, then a diagram with a decimal key.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchTap } from './lab-helpers';

const SLUG = 'y8-16-3-0a-stem-and-leaf-diagrams';
const eq = (page: Page) => page.locator('#eq');
const fb = (page: Page) => page.locator('#feedback');

async function press(page: Page, name: string) {
  const b = page.getByRole('button', { name, exact: true }).first();
  await b.scrollIntoViewIfNeeded();
  await b.tap();
  await page.waitForTimeout(150);
}
async function leaf(page: Page, n: number) {
  await touchTap(page, `[data-leaf="${n}"]`);
  await page.waitForTimeout(200);
}

test('stem-and-leaf diagrams lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('stem-and-leaf diagrams lab: build, key, mode, median, range, decimals', async ({ page }) => {
  const lab = await openLab(page, SLUG);
  await press(page, '18');
  await expect(fb(page)).toContainText('a smaller value is still waiting');
  for (const v of [14, 18, 19, 23, 23, 23, 26, 27, 29, 31, 31, 33, 35, 40, 42])
    await press(page, String(v));
  await expect(eq(page)).toHaveText('All 15 in order');
  await press(page, 'Next step');

  await press(page, '5');
  await expect(fb(page)).toContainText('only the last digit');
  await press(page, '35');
  await press(page, 'Next step');

  await leaf(page, 9);
  await expect(fb(page)).toContainText('31 appears 2 times');
  expect(await smallTargets(page)).toEqual([]);
  await leaf(page, 4);
  await expect(eq(page)).toHaveText('Mode = 23 minutes');
  await press(page, 'Next step');

  await leaf(page, 8);
  await expect(fb(page)).toContainText('value number 9 of 15');
  await leaf(page, 7);
  await expect(eq(page)).toHaveText('Median = 27 minutes');
  await press(page, 'Next step');

  await leaf(page, 0);
  await leaf(page, 14);
  await press(page, '26');
  await press(page, '28');
  await expect(eq(page)).toHaveText('Range = 28 minutes');
  await press(page, 'Next step');

  await press(page, '53 cm');
  await expect(fb(page)).toContainText('5.3, not 53');
  await press(page, '5.3 cm');
  await press(page, '4.6 cm');
  await expect(eq(page)).toHaveText('Tallest 5.3 cm, median 4.6 cm');
  expect((await lab.messages()).at(-1)).toBe('{"type":"lab-progress","done":7,"total":7}');
  expect(lab.problems).toEqual([]);
});
