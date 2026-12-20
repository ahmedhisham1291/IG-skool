// The lesson lab Perimeter (L7-15.0a), walked by touch: walk the edge, the pitch, missing sides with
// the measuring sticks, the goat's fence, fence and carpet, free play.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = 'y7-15-0-0a-perimeter';
const eq = (page: Page) => page.locator('#eq');
const say = (page: Page) => page.locator('#say');

async function press(page: Page, name: string) {
  const b = page.getByRole('button', { name, exact: true }).first();
  await b.scrollIntoViewIfNeeded();
  await b.tap();
  await page.waitForTimeout(name.startsWith('Next') || name.startsWith('Go to') ? 700 : 300);
}
async function tap(page: Page, selector: string) {
  await touchTap(page, selector);
  await page.waitForTimeout(300);
}
async function corners(page: Page, n: number) {
  for (let i = 0; i < n; i += 1) await tap(page, '[data-walker]');
}

test('perimeter lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('perimeter lab: walk, pitch, missing sides, goat, fence and carpet, free play', async ({
  page,
}) => {
  const lab = await openLab(page, SLUG);
  await touchDragTo(page, '[data-walker]', '#scene', { x: 320 / 360, y: 249 / 300 });
  await expect(eq(page)).toHaveText('4 = 4 so far');
  await corners(page, 5);
  await expect(eq(page)).toHaveText('4 + 1 + 2 + 2 + 2 + 3 = 14 cm');
  expect(await smallTargets(page)).toEqual([]);
  await press(page, 'Next: the pitch');
  await corners(page, 4);
  await expect(page.locator('#work')).toContainText('2 × (50 + 30) = 2 × 80 = 160 m');
  await press(page, 'Next: the garden');

  await expect(page.locator('[data-walker]')).toHaveCount(0);
  await touchDragTo(page, '[data-stick="0"]', '#scene', { x: 0.2, y: 0.2 });
  await expect(say(page)).toContainText('long side');
  await touchDragTo(page, '[data-stick="0"]', '#scene', { x: 0.5, y: 0.85 });
  await expect(page.locator('#work')).toContainText('10 − 6 = 4 m');
  await tap(page, '[data-stick="1"]');
  await corners(page, 6);
  await expect(eq(page)).toHaveText('10 + 4 + 4 + 4 + 6 + 8 = 36 m');
  await press(page, 'Next: practice');

  await corners(page, 2);
  await expect(say(page)).toContainText('goat could walk out');
  await corners(page, 2);
  await expect(eq(page)).toContainText('38 m');
  await press(page, 'Next challenge');
  await corners(page, 4);
  await expect(say(page)).toContainText('roll the tiles');
  await touchDragTo(page, '[data-roller]', '#scene', { x: 0.5, y: 0.6 });
  await tap(page, '[data-roller]');
  await expect(say(page)).toContainText('carpet 24 m²');
  await press(page, 'Next challenge');
  await corners(page, 3);
  await expect(eq(page)).toHaveText('4 + 5 + 3 = 12 m');
  await press(page, 'Next challenge');
  await tap(page, '[data-stick="0"]');
  await tap(page, '[data-stick="1"]');
  await corners(page, 6);
  await expect(eq(page)).toHaveText('12 + 3 + 7 + 6 + 5 + 9 = 42 m');
  expect((await lab.messages()).at(-1)).toBe('{"type":"lab-progress","done":7,"total":7}');
  await press(page, 'Go to free play');
  await touchDragTo(page, '[data-corner]', '#scene', { x: 0.47, y: 0.5 });
  await expect(eq(page)).toContainText('Fence');
  expect(lab.problems).toEqual([]);
});
