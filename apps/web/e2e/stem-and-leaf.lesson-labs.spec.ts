// The lesson lab "Stem-and-leaf diagrams: build and read" (L8-16.3a), walked by touch: hang the
// cards, order the leaves, the key, mode, median and range, four challenges and the hidden clock.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = 'y8-16-3-0a-stem-and-leaf-diagrams';
const feedback = (page: Page) => page.locator('#feedback');
const eq = (page: Page) => page.locator('#eq');

async function press(page: Page, name: string, wait = 250) {
  const b = page.getByRole('button', { name, exact: true }).first();
  await b.scrollIntoViewIfNeeded();
  await b.tap();
  await page.waitForTimeout(wait);
}
async function tap(page: Page, selector: string) {
  await touchTap(page, selector);
  await page.waitForTimeout(150);
}
async function answer(page: Page, n: number) {
  for (const d of String(n)) await press(page, d, 60);
  await press(page, 'Check');
}

test('stem-and-leaf lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('stem-and-leaf lab: hang, order, read, practice and the hidden clock', async ({ page }) => {
  test.setTimeout(120_000);
  const lab = await openLab(page, SLUG);
  expect(await smallTargets(page)).toEqual([]);

  // Step 1: the first card by a drag, the others by a tap on the hook; two wrong hooks.
  await touchDragTo(page, '[data-card="c"]', '#scene', { x: 0.5, y: 149 / 300 });
  await expect(feedback(page)).toContainText('14 is stem 1, leaf 4.');
  await tap(page, '[data-hook="2"]');
  await expect(feedback(page)).toContainText('2 is the units');
  await tap(page, '[data-hook="3"]');
  await tap(page, '[data-hook="1"]');
  await expect(feedback(page)).toContainText('no tens');
  await tap(page, '[data-hook="0"]');
  for (const s of [2, 2, 3, 1, 3, 2]) await tap(page, `[data-hook="${s}"]`);
  await expect(eq(page)).toHaveText('All 9 planes are up');
  await press(page, 'Next step');

  // Step 2: rows 2 and 3 in order, then the key.
  await tap(page, '[data-leaf="1"]');
  await expect(feedback(page)).toContainText('There is a smaller leaf than 7');
  await tap(page, '[data-leaf="0"]');
  await tap(page, '[data-leaf="2"]');
  await tap(page, '[data-leaf="1"]');
  await expect(feedback(page)).toContainText('Row 2 is in order: 1, 6, 7.');
  for (const k of [0, 2, 1]) await tap(page, `[data-leaf="${k}"]`);
  await press(page, '5 m');
  await expect(feedback(page)).toContainText('Do not add them');
  await press(page, '14 m');
  await expect(eq(page)).toHaveText('In order, with a key');
  await press(page, 'Next step');

  // Step 3: mode, median, range.
  await answer(page, 2);
  await expect(feedback(page)).toContainText('A leaf without its stem');
  await answer(page, 32);
  await answer(page, 26);
  await answer(page, 35);
  await expect(feedback(page)).toContainText('Now take away the smallest');
  await answer(page, 27);
  await expect(eq(page)).toHaveText('Mode 32, median 26, range 27');
  await press(page, 'Next step');

  // Practice 1 to 4.
  await press(page, '4', 100);
  await expect(feedback(page)).toContainText('Nobody has 4 points');
  await press(page, '34');
  await press(page, 'Next challenge');
  await answer(page, 7);
  await expect(feedback(page)).toContainText('only the leaf');
  await answer(page, 17);
  await press(page, 'Next challenge');
  await tap(page, '[data-leaf="3"]');
  await expect(feedback(page)).toContainText('Exactly 40 is not more than 40');
  for (const k of [4, 5, 6]) await tap(page, `[data-leaf="${k}"]`);
  await tap(page, '[data-leaf="7"]');
  await press(page, 'Next challenge');
  await answer(page, 22);
  await expect(feedback(page)).toContainText('one of the two middle values');
  await answer(page, 24);
  await expect(page.locator('#found')).toContainText('Every plane is on its hook!');
  await press(page, 'Play the hidden clock');

  // The game: eight tries on the hidden clock.
  for (let i = 0; i < 8; i += 1) {
    await press(page, 'Start the clock', i === 0 ? 1600 : 400 + 150 * i);
    if (i === 0) await expect(page.locator('#scene')).toContainText('? ?');
    await press(page, 'Stop!', 100);
  }
  await expect(eq(page)).toHaveText(/^Median \d+(\.5)?, range \d+$/);
  expect(await smallTargets(page)).toEqual([]);
  expect(lab.problems).toEqual([]);
  expect((await lab.messages()).length).toBeGreaterThan(0);
});
