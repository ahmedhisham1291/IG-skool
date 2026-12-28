// The lesson lab "Foil for the robot" (L9-7.2a), walked by touch: the cut, a missing length, a hole,
// four challenges, six parts and the foil that tears.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchTap } from './lab-helpers';

const SLUG = 'y8-7-2-0a-areas-of-compound-shapes';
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
  for (const d of String(n)) await press(page, d === '.' ? 'Decimal point' : d, 60);
  await press(page, 'Check');
}

test('robot foil lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('robot foil lab: divide, arm, hole, practice and the foil', async ({ page }) => {
  test.setTimeout(120_000);
  const lab = await openLab(page, SLUG);
  expect(await smallTargets(page)).toEqual([]);

  // Step 1: the right cut, then A, B and the total.
  await tap(page, '[data-cut="1"]');
  await expect(feedback(page)).toContainText('half robot');
  await tap(page, '[data-cut="3"]');
  await tap(page, '[data-cut="2"]');
  await answer(page, 500);
  await answer(page, 314.2);
  await expect(feedback(page)).toContainText('a whole circle');
  await answer(page, 157.1);
  await answer(page, 657.1);
  await press(page, 'Next step');

  // Step 2: the missing length, then no corner twice.
  await answer(page, 16);
  await expect(feedback(page)).toContainText('the whole arm');
  await answer(page, 11);
  await answer(page, 96);
  await expect(feedback(page)).toContainText('the corner twice');
  await answer(page, 66);
  await answer(page, 100);
  await answer(page, 166);
  await press(page, 'Next step');

  // Step 3: a hole is subtracted.
  await press(page, '+ add the circle');
  await expect(feedback(page)).toContainText('Foil on a window?');
  await press(page, '− subtract the circle');
  await answer(page, 113.1);
  await answer(page, 286.9);
  await expect(eq(page)).toContainText('286.9 cm²');
  await press(page, 'Next step');

  // Practice 1 to 4.
  await answer(page, 24);
  await expect(feedback(page)).toContainText('Add the round end');
  await answer(page, 30);
  await press(page, 'Next challenge');
  await answer(page, 74.1);
  await answer(page, 88.3);
  await press(page, 'Next challenge');
  await answer(page, 354.2);
  await expect(feedback(page)).toContainText('It is a hole');
  await answer(page, 274.2);
  await press(page, 'Next challenge');
  await tap(page, '[data-pick="disc"]');
  await expect(feedback(page)).toContainText('Compare!');
  await tap(page, '[data-pick="square"]');
  await expect(page.locator('#found')).toContainText('The robot shines!');
  await press(page, 'Cover six parts');

  // The foil: three wrong areas, and it is gone.
  const cover = async (n: number) => {
    for (const d of String(n)) await press(page, d, 60);
    await press(page, 'Cover');
  };
  await cover(1);
  await expect(feedback(page)).toContainText('Rrrip!');
  await cover(1);
  await cover(1);
  await expect(eq(page)).toHaveText('0 of 3 parts covered');
  await press(page, 'Play again');

  // A new game: the reason shows how the area is worked out.
  await cover(1);
  await expect(feedback(page)).toContainText(/Rrrip! .+ = \d+\./);
  expect(await smallTargets(page)).toEqual([]);
  expect(lab.problems).toEqual([]);
  expect((await lab.messages()).length).toBeGreaterThan(0);
});
