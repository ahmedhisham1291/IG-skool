// The lesson lab Volume of any prism (L9-14.1a), walked by touch: the cut, the count, an order,
// four customers (one wrong cut on the way) and free play.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchDragTo } from './lab-helpers';

const SLUG = 'y8-14-1-0a-volume-of-any-prism';
const eq = (page: Page) => page.locator('#eq');
const fb = (page: Page) => page.locator('#feedback');
const shot = async (page: Page, name: string) => {
  const dir = process.env.LAB_SHOTS;
  if (dir) await page.screenshot({ path: `${dir}/${name}.png`, fullPage: true });
};

async function press(page: Page, name: string, times = 1) {
  for (let i = 0; i < times; i += 1) {
    const b = page.getByRole('button', { name, exact: true }).first();
    await b.scrollIntoViewIfNeeded();
    await b.tap();
  }
}

test('any prism lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('any prism lab: slice, count, order, customers, free play', async ({ page }, info) => {
  test.slow(); // about forty taps
  const at = (name: string) => shot(page, `${info.project.name}-${name}`);
  const lab = await openLab(page, SLUG);
  expect(await smallTargets(page)).toEqual([]);
  await at('1-start');

  await touchDragTo(page, '[data-knife="slope"]', '#scene', { x: 0.5, y: 0.3 });
  await expect(fb(page)).toContainText('do not stay the same');
  await at('2-wrong-cut');
  await press(page, 'Try the other cut');
  await touchDragTo(page, '[data-knife="across"]', '#scene', { x: 0.5, y: 0.3 });
  await expect(eq(page)).toHaveText('Every slice is the same trapezium');
  await at('3-right-cut');
  await press(page, 'Next: count the slices');

  await press(page, 'Move on 1 cm', 3);
  await expect(eq(page)).toHaveText('35 × 3 = 105 cm³');
  await at('4-count');
  await touchDragTo(page, '[data-cut="knife"]', '#scene', { x: 0.99, y: 0.2 });
  await expect(eq(page)).toHaveText('35 × 12 = 420 cm³');
  await press(page, 'Next: cut an order');

  await press(page, 'Move on 1 cm', 13);
  await press(page, 'Cut here');
  await expect(fb(page)).toContainText('520 cm³, 80 cm³ too little');
  await at('5-order-short');
  await press(page, 'Move on 1 cm', 2);
  await press(page, 'Cut here');
  await expect(eq(page)).toHaveText('40 × 15 = 600 cm³');
  await at('6-order-done');
  await press(page, 'Next: practice');

  for (const [n, sum] of [
    [7, '18 × 7 = 126 cm³'],
    [9, '12 × 9 = 108 cm³'],
    [8, '28 × 8 = 224 cm³'],
  ] as const) {
    if (n === 9) await at('7-triangle');
    await press(page, 'Move on 1 cm', n);
    await press(page, 'Cut here');
    await expect(eq(page)).toHaveText(sum);
    await press(page, 'Next customer');
  }
  await press(page, 'Move on 1 cm', 3);
  await at('8-tray');
  await press(page, 'Test the tray');
  await expect(eq(page)).toHaveText('20 × 8 = 160 cm³');
  expect((await lab.messages()).at(-1)).toBe('{"type":"lab-progress","done":7,"total":7}');

  await press(page, 'Go to free play');
  await press(page, 'Triangle');
  await expect(page.locator('#goal')).toContainText('Omar orders');
  expect(await smallTargets(page)).toEqual([]);
  await at('9-free');
  expect(lab.problems).toEqual([]);
});
