// The lesson lab "The juice stand" (L8-15.3c), walked by touch: lift the roof, areas first, the same
// volume, four challenges and the bees.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = 'y8-15-3-0c-compound-prisms-and-equal-volumes';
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

test('juice stand lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('juice stand lab: cut, front, same, practice and the bees', async ({ page }) => {
  test.setTimeout(120_000);
  const lab = await openLab(page, SLUG);
  expect(await smallTargets(page)).toEqual([]);

  // Step 1: lift the roof, two volumes, the total.
  await touchDragTo(page, '[data-roof="r"]', '#scene', { x: 0.5, y: 0.02 });
  await expect(feedback(page)).toContainText('Two simple parts');
  await answer(page, 240);
  await answer(page, 120);
  await expect(feedback(page)).toContainText('Keep the half');
  await answer(page, 60);
  await answer(page, 300);
  await expect(eq(page)).toHaveText('240 + 60 = 300 cm³');
  await press(page, 'Next step');

  // Step 2: two areas, then the volume.
  await answer(page, 6);
  await answer(page, 8);
  await expect(feedback(page)).toContainText('Take half');
  await answer(page, 4);
  await answer(page, 16);
  await expect(feedback(page)).toContainText('not plus');
  await answer(page, 60);
  await press(page, 'Next step');

  // Step 3: 7 cm long, then 10 cm, then the reason.
  await touchDragTo(page, '[data-pull="p"]', '#scene', { x: 206 / 360, y: 201 / 300 });
  await expect(feedback(page)).toContainText('It holds 42 cm³. Not enough yet.');
  await touchDragTo(page, '[data-pull="p"]', '#scene', { x: 248 / 360, y: 180 / 300 });
  await expect(feedback(page)).toContainText('The same volume!');
  await press(page, 'Half as long, too');
  await expect(feedback(page)).toContainText('only a quarter');
  await press(page, 'Twice as long');
  await press(page, 'Next step');

  // Practice 1 to 4.
  await answer(page, 240);
  await expect(feedback(page)).toContainText('corners beside the roof are empty');
  await answer(page, 200);
  await press(page, 'Next challenge');
  await tap(page, '[data-pick="no"]');
  await expect(feedback(page)).toContainText('twice as high');
  await tap(page, '[data-pick="yes"]');
  await press(page, 'Next challenge');
  await answer(page, 4);
  await expect(feedback(page)).toContainText('4 cubes need 108');
  await answer(page, 3);
  await press(page, 'Next challenge');
  await press(page, 'The length is missing');
  await expect(feedback(page)).toContainText('that is the length');
  await press(page, 'The half of the triangle is missing');
  await expect(page.locator('#found')).toContainText('The stand is open!');
  await press(page, 'Beat the bees');

  // The bees: one right volume, read from the order, then three wrong ones.
  const words = (await page.locator('#scene').textContent()) ?? '';
  const get = (name: string) => Number(new RegExp(`${name}(\\d+)`).exec(words)?.[1] ?? 0);
  const [w, h, t, l] = [get('width'), get('wall'), get('roof'), get('length')];
  expect(w * h * t * l, 'the order shows its four lengths').toBeGreaterThan(0);
  await answer(page, (w * h + (w * t) / 2) * l);
  await expect(feedback(page)).toContainText('Yes:');
  for (let i = 0; i < 3; i += 1) {
    await answer(page, 1);
    await expect(feedback(page)).toContainText('A bee smells the juice!');
  }
  await expect(eq(page)).toHaveText('1 of 4 cartons right');
  expect(await smallTargets(page)).toEqual([]);
  expect(lab.problems).toEqual([]);
  expect((await lab.messages()).length).toBeGreaterThan(0);
});
