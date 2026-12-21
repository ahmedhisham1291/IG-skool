// The lesson lab Misleading graphs (L8-16.5b), walked by touch: a cut axis moved to zero, an
// uneven scale, a picture that grows both ways, and an honest sentence for an advert.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = 'y8-16-5-0b-misleading-graphs';
const eq = (page: Page) => page.locator('#eq');
const fb = (page: Page) => page.locator('#feedback');

async function press(page: Page, name: string) {
  const b = page.getByRole('button', { name, exact: true }).first();
  await b.scrollIntoViewIfNeeded();
  await b.tap();
  await page.waitForTimeout(150);
}
async function tap(page: Page, selector: string) {
  await touchTap(page, selector);
  await page.waitForTimeout(200);
}

test('misleading graphs lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('misleading graphs lab: cut axis, scale, pictures, advert', async ({ page }) => {
  const lab = await openLab(page, SLUG);
  await expect(eq(page)).toHaveText('Axis starts at 60');
  await press(page, '8');
  await expect(fb(page)).toContainText('72 − 60');
  await press(page, '3');
  await touchDragTo(page, '[data-start]', '#scene', { x: 60 / 360, y: 270 / 300 });
  await tap(page, '[data-start]');
  for (let i = 0; i < 6 && (await page.locator('[data-start]').count()) > 0; i += 1)
    await tap(page, '[data-start]');
  await expect(eq(page)).toHaveText('Axis starts at 0: February looks 1.1 × as tall');
  await press(page, 'about 1.1');
  await press(page, 'Next step');

  expect(await smallTargets(page)).toEqual([]);
  await press(page, '20');
  await expect(fb(page)).toContainText('Keep going up');
  await press(page, '50');
  await expect(eq(page)).toHaveText('Equal steps of 10: the real jump shows');
  await press(page, 'Next step');

  await tap(page, '[data-grow]');
  await tap(page, '[data-grow]');
  await expect(eq(page)).toHaveText('March: 2 × as tall, 2 × as wide');
  await press(page, '2 times');
  await press(page, '4 times');
  await press(page, 'Next step');

  await press(page, 'Sales tripled');
  await press(page, 'Sales went up by 8 phones, about 12.5%');
  await expect(eq(page)).toHaveText('64 → 72: up 8, about 12.5%');
  expect((await lab.messages()).at(-1)).toBe('{"type":"lab-progress","done":6,"total":6}');
  expect(lab.problems).toEqual([]);
});
