// The lesson lab "The sand wall" (L8-15.3b), walked by touch: slices from a bucket, area then height, a
// check, four challenges and the wave.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = 'y8-15-3-0b-a-missing-length-from-a-volume';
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

test('sand wall lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('sand wall lab: length, height, check, practice and the wave', async ({ page }) => {
  test.setTimeout(120_000);
  const lab = await openLab(page, SLUG);
  expect(await smallTargets(page)).toEqual([]);

  // Step 1: two more slices, then the length of the whole wall.
  await tap(page, '[data-spot="s"]');
  await tap(page, '[data-spot="s"]');
  await answer(page, 3);
  await expect(feedback(page)).toContainText('still sand in the bucket');
  await answer(page, 6);
  await expect(eq(page)).toHaveText('72 ÷ 12 = 6 cm');
  await press(page, 'Next step');

  // Step 2: the area, 4 cm high, 5 cm high, then a second triangle.
  await answer(page, 960);
  await expect(feedback(page)).toContainText('Work backwards');
  await answer(page, 15);
  await touchDragTo(page, '[data-top="t"]', '#scene', { x: 0.5, y: 170 / 300 });
  await expect(feedback(page)).toContainText('Now it is 12 cm²');
  await touchDragTo(page, '[data-top="t"]', '#scene', { x: 0.5, y: 151 / 300 });
  await expect(feedback(page)).toContainText('Now try a base of 10 cm');
  await touchDragTo(page, '[data-top="t"]', '#scene', { x: 0.5, y: 189 / 300 });
  await expect(feedback(page)).toContainText('More than one triangle can work');
  await press(page, 'Next step');

  // Step 3: the slip, then the right height.
  await press(page, 'The length');
  await expect(feedback(page)).toContainText('the length was used');
  await press(page, 'The half of the triangle');
  await answer(page, 2.5);
  await expect(feedback(page)).toContainText('That is the first answer');
  await answer(page, 5);
  await press(page, 'Next step');

  // Practice 1 to 4.
  await answer(page, 1215);
  await expect(feedback(page)).toContainText('135 × 9');
  await answer(page, 15);
  await press(page, 'Next challenge');
  await answer(page, 2);
  await expect(feedback(page)).toContainText('half of that');
  await answer(page, 4);
  await press(page, 'Next challenge');
  await answer(page, 3);
  await expect(feedback(page)).toContainText('Keep the half');
  await answer(page, 6);
  await press(page, 'Next challenge');
  await tap(page, '[data-pick="no"]');
  await expect(feedback(page)).toContainText('But 80 ÷ 10 is 8');
  await tap(page, '[data-pick="yes"]');
  await expect(page.locator('#found')).toContainText('The wall is ready!');
  await press(page, 'Beat the wave');

  // The wave: one right answer, worked out from the rows, then three wrong ones.
  const words = (await page.locator('#scene').textContent()) ?? '';
  const get = (name: string) => Number(new RegExp(`${name}(\\d+)`).exec(words)?.[1] ?? 0);
  const v = get('volume');
  const a = get('area');
  const l = get('length');
  const other = get('base') || get('height');
  expect(v, 'the wall shows its volume').toBeGreaterThan(0);
  expect(a || l, 'the wall shows an area or a length').toBeGreaterThan(0);
  await answer(page, a ? v / a : other ? (2 * v) / l / other : v / l);
  await expect(feedback(page)).toContainText('Yes:');
  for (let i = 0; i < 3; i += 1) {
    await answer(page, 1);
    await expect(feedback(page)).toContainText('The wave comes closer!');
  }
  await expect(eq(page)).toHaveText('1 of 4 answers right');
  expect(await smallTargets(page)).toEqual([]);
  expect(lab.problems).toEqual([]);
  expect((await lab.messages()).length).toBeGreaterThan(0);
});
