// The lesson lab Area of a circle (L9-7.1a), walked by touch: unroll the slices, measure the
// radius, square it, round with square units; the diameter halved first.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = 'y8-7-1-0a-the-area-of-a-circle';
const eq = (page: Page) => page.locator('#eq');
const say = (page: Page) => page.locator('#say');
/** The circle's centre and its radius on screen, as fractions of the 360 by 300 scene. */
const EDGE = { x: (180 + 96) / 360, y: 140 / 300 };
const SHORT = { x: (180 + 58) / 360, y: 140 / 300 };

async function press(page: Page, name: string) {
  const b = page.getByRole('button', { name, exact: true }).first();
  await b.scrollIntoViewIfNeeded();
  await b.tap();
  await page.waitForTimeout(name.startsWith('Next') || name.startsWith('Go to') ? 700 : 300);
}
async function solve(page: Page, square: string, answer: string) {
  await touchDragTo(page, '[data-radius]', '#scene', EDGE);
  await press(page, square);
  await press(page, answer);
}

test('area of a circle lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('area of a circle lab: slices, fountain, diameter, practice', async ({ page }) => {
  const lab = await openLab(page, SLUG);
  await touchDragTo(page, '[data-feteer]', '#scene', { x: 0.5, y: 0.9 });
  await press(page, 'The row is 2 pi r wide');
  await expect(say(page)).toContainText('whole crust');
  await press(page, '32 slices');
  await press(page, 'The row is pi r wide');
  await expect(eq(page)).toHaveText('A = πr × r = πr²');
  await press(page, 'Next: the fountain');

  await touchDragTo(page, '[data-radius]', '#scene', SHORT);
  await expect(say(page)).toContainText('Not at the edge');
  await touchDragTo(page, '[data-radius]', '#scene', EDGE);
  await expect(eq(page)).toHaveText('A = π × 3²');
  await press(page, '3 × 2 = 6');
  await expect(say(page)).toContainText('times two');
  await press(page, '3 × 3 = 9');
  await press(page, '28.3 m');
  await expect(say(page)).toContainText('square units');
  await press(page, '28.3 m²');
  await expect(page.locator('#work')).toContainText('≈ 28.3 m² (1 d.p.)');
  expect(await smallTargets(page)).toEqual([]);
  await press(page, 'Next: across');

  await solve(page, '15 × 15 = 225', '706.9 cm²');
  await press(page, 'Next: practice');
  for (const [square, answer] of [
    ['6 × 6 = 36', '113.1 m²'],
    ['3.5 × 3.5 = 12.25', '38.5 m²'],
    ['4 × 4 = 16', '50.3 cm²'],
    ['5 × 5 = 25', '78.5 cm²'],
  ] as const) {
    await solve(page, square, answer);
    if (answer !== '78.5 cm²') await press(page, 'Next challenge');
  }
  expect((await lab.messages()).at(-1)).toBe('{"type":"lab-progress","done":7,"total":7}');
  await press(page, 'Go to free play');
  await touchTap(page, '[data-radius]');
  await expect(say(page)).toContainText('r = 3 m');
  expect(lab.problems).toEqual([]);
});
