// The lesson lab "The rope and the paint" (L9-7.1b), walked by touch: the rope for one tin, the keys
// in order, answers in terms of pi, four challenges and the wet paint.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = 'y8-7-1-0b-exact-answers-and-working-backwards';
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

test('rope and paint lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('rope and paint lab: rope, keys, exact, practice and the wet paint', async ({ page }) => {
  test.setTimeout(120_000);
  const lab = await openLab(page, SLUG);
  expect(await smallTargets(page)).toEqual([]);

  // Step 1: too long, then the right rope, one tap at a time.
  await touchDragTo(page, '[data-rope="r"]', '#scene', { x: 282 / 360, y: 148 / 300 });
  await expect(feedback(page)).toContainText('The tin covers only 20');
  await touchDragTo(page, '[data-rope="r"]', '#scene', { x: 238 / 360, y: 148 / 300 });
  await expect(feedback(page)).toContainText('There is paint left');
  for (let i = 0; i < 8 && !(await eq(page).textContent())?.includes('2.523'); i += 1)
    await press(page, '0.1 m longer');
  await expect(eq(page)).toContainText('2.523');
  await press(page, 'Next step');

  // Step 2: three rows of keys.
  await press(page, '√');
  await expect(feedback(page)).toContainText('First undo the × π');
  await press(page, '÷ π');
  await press(page, '÷ 2');
  await expect(feedback(page)).toContainText('Half does not undo a square');
  await press(page, '√');
  await press(page, 'Next one');
  await press(page, '÷ π');
  await press(page, '÷ 2');
  await press(page, 'Next one');
  for (const k of ['÷ π', '√', '× 2', '× π']) await press(page, k);
  await expect(feedback(page)).toContainText('35.449');
  await press(page, 'Next step');

  // Step 3: in terms of pi.
  await answer(page, 7);
  await expect(feedback(page)).toContainText('C uses the diameter');
  await answer(page, 14);
  await answer(page, 196);
  await expect(feedback(page)).toContainText('Halve it first');
  await answer(page, 49);
  await answer(page, 6);
  await answer(page, 9);
  await expect(eq(page)).toContainText('exact');
  await press(page, 'Next step');

  // Practice 1 to 4.
  await answer(page, 3.2);
  await expect(feedback(page)).toContainText('Now the square root');
  await answer(page, 1.8);
  await press(page, 'Next challenge');
  await answer(page, 121);
  await answer(page, 11);
  await press(page, 'Next challenge');
  await answer(page, 286.5);
  await expect(feedback(page)).toContainText('You used the diameter');
  await answer(page, 71.6);
  await press(page, 'Next challenge');
  await tap(page, '[data-pick="sixty"]');
  await expect(feedback(page)).toContainText('20 × π');
  await tap(page, '[data-pick="pi"]');
  await expect(page.locator('#found')).toContainText('The game can start!');
  await press(page, 'Help Omar out');

  // The wet paint: one right answer, read from the question, then three wrong ones.
  const words = (await page.locator('#scene').textContent()) ?? '';
  const n = Number(/= (\d+)/.exec(words)?.[1] ?? 0);
  expect(n, 'the question shows its number').toBeGreaterThan(0);
  const right = words.startsWith('d')
    ? n
    : words.startsWith('r')
      ? n * n
      : words.startsWith('A')
        ? Math.sqrt(n)
        : n / 2;
  await answer(page, right);
  await expect(feedback(page)).toContainText('Yes:');
  for (let i = 0; i < 3; i += 1) {
    await answer(page, 7);
    await expect(feedback(page)).toContainText('Splash!');
  }
  await expect(eq(page)).toHaveText('1 of 6 stones');
  expect(await smallTargets(page)).toEqual([]);
  expect(lab.problems).toEqual([]);
  expect((await lab.messages()).length).toBeGreaterThan(0);
});
