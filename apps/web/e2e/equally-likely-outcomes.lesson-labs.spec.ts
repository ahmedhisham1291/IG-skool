// The lesson lab Equally likely outcomes (L8-13.1b), walked by touch: place three throws, count
// the grid, loop the outcomes, totals, five practice tables (one with its sides swapped), race.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = 'y8-13-1-0b-equally-likely-outcomes';
const say = (page: Page) => page.locator('#say');
const eq = (page: Page) => page.locator('#eq');
const feedback = (page: Page) => page.locator('#feedback');

async function press(page: Page, name: string) {
  const b = page.getByRole('button', { name, exact: true }).first();
  await b.scrollIntoViewIfNeeded();
  await b.tap();
  await page.waitForTimeout(80);
}
/** Taps the place `a` along and `u` up (both from 1). */
async function place(page: Page, a: number, u: number) {
  await touchTap(page, `[data-place="${a - 1}-${u - 1}"]`);
  await page.waitForTimeout(40);
}

test('equally likely outcomes lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('equally likely outcomes lab: grid, loop, totals, practice, race', async ({ page }) => {
  test.setTimeout(90_000);
  const lab = await openLab(page, SLUG);
  await place(page, 5, 2);
  await expect(feedback(page)).toContainText('Walk along the bottom to 2, then climb up to 5');
  expect(await smallTargets(page)).toEqual([]);
  await place(page, 2, 5);
  await place(page, 5, 2);
  await expect(feedback(page)).toContainText('two different outcomes');
  await place(page, 4, 4);
  await press(page, 'Put a cross for every throw');
  await press(page, '12');
  await expect(feedback(page)).toContainText('The first column has 6');
  await press(page, '36');
  await press(page, 'Next step');

  for (const i of [1, 2, 3, 4, 5, 6]) await place(page, 4, i);
  await press(page, 'Check my loop');
  await expect(feedback(page)).toContainText('(4, 4) is in your loop');
  await place(page, 4, 4);
  await press(page, 'Check my loop');
  await expect(feedback(page)).toContainText('5 places are still missing');
  for (const i of [1, 2, 3, 5, 6]) await place(page, i, 4);
  await press(page, 'Check my loop');
  await press(page, '10/26');
  await expect(feedback(page)).toContainText('ALL the places');
  await press(page, '10/36');
  await expect(eq(page)).toHaveText('P(one 4 only) = 10/36');
  await expect(feedback(page)).toContainText('equivalent to 5/18');
  await press(page, 'Next step');

  for (const i of [1, 2, 3, 4, 5, 6]) await place(page, i, 7 - i);
  await press(page, 'Check my loop');
  await press(page, '1/11');
  await expect(feedback(page)).toContainText('do not come equally often');
  await press(page, '6/36');
  await press(page, 'Next step');

  // The loop can be drawn with one finger.
  await touchDragTo(page, '[data-place="0-0"]', '#board', { x: 280 / 360, y: 281 / 352 });
  await expect(page.locator('#hintline')).toContainText('In the loop: 5');
  for (let a = 1; a <= 4; a += 1) for (let u = 2; a + u <= 6; u += 1) await place(page, a, u);
  await press(page, 'Check my loop');
  await press(page, '15/36');
  await press(page, 'Next challenge');
  await place(page, 5, 1);
  await place(page, 6, 1);
  await press(page, 'Check my loop');
  await press(page, '2/12');
  await press(page, 'Next challenge');
  for (const i of [1, 2, 3]) await place(page, i, i);
  await press(page, 'Check my loop');
  await press(page, '3/15');
  await press(page, 'Next challenge');
  await place(page, 2, 3);
  await place(page, 3, 2);
  await press(page, 'Check my loop');
  await press(page, '2/12');
  await press(page, 'Next challenge');
  for (const [a, u] of [
    [1, 1],
    [1, 2],
    [2, 1],
    [1, 4],
    [2, 3],
    [3, 2],
    [4, 1],
    [3, 4],
    [4, 3],
  ])
    await place(page, a!, u!);
  await press(page, 'Check my loop');
  await press(page, '9/16');
  expect(await lab.messages()).toContain('{"type":"lab-progress","done":8,"total":8}');
  await press(page, 'Go to the race');

  await press(page, 'Camel 7');
  await expect(say(page)).toContainText('6 of the 36 outcomes');
  expect(await smallTargets(page)).toEqual([]);
  await press(page, 'Throw the dice');
  await expect(page.locator('#hintline')).toHaveText('1 throw');
  await press(page, 'Run to the finish');
  await expect(page.getByRole('button', { name: 'Race again' })).toBeVisible({ timeout: 40_000 });
  await expect(page.locator('#work')).toContainText('Races won');
  expect(lab.problems).toEqual([]);
});
